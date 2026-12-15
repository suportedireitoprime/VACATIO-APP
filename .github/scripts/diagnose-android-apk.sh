#!/usr/bin/env bash
set -u

LABEL="${1:?label obrigatorio}"
APK_DIR="${2:?pasta do apk obrigatoria}"
PREVIOUS_DIR="${3:-}"
PACKAGE="br.com.vacatio.app"
OUT="diagnostico-${LABEL}"
mkdir -p "$OUT"

APK="$(find "$APK_DIR" -type f -name '*.apk' | head -n 1)"
{
  echo "label=${LABEL}"
  echo "apk=${APK:-nao-encontrado}"
  date -u '+inicio_utc=%Y-%m-%dT%H:%M:%SZ'
  adb shell getprop ro.build.version.release || true
  adb shell getprop ro.build.version.sdk || true
  adb shell getprop ro.product.model || true
} > "$OUT/resumo.txt"

if [ -z "${APK:-}" ]; then
  echo "APK nao encontrado em ${APK_DIR}" | tee -a "$OUT/resumo.txt"
  exit 1
fi

ls -lh "$APK" >> "$OUT/resumo.txt"
sha256sum "$APK" >> "$OUT/resumo.txt"

adb wait-for-device
adb shell input keyevent 82 || true
adb logcat -c || true

if [ -n "$PREVIOUS_DIR" ] && [ -d "$PREVIOUS_DIR" ]; then
  PREVIOUS_APK="$(find "$PREVIOUS_DIR" -type f -name '*.apk' | head -n 1)"
  echo "Instalando anterior ${PREVIOUS_APK}" | tee "$OUT/install-anterior.txt"
  adb install -r -g "$PREVIOUS_APK" >> "$OUT/install-anterior.txt" 2>&1
  echo "install_anterior_status=$?" | tee -a "$OUT/resumo.txt"
  adb shell am start -W -n "${PACKAGE}/.MainActivity" > "$OUT/am-start-anterior.txt" 2>&1 || true
  sleep 12
  adb exec-out screencap -p > "$OUT/screenshot-anterior.png" || true
  adb shell pidof "$PACKAGE" > "$OUT/pid-anterior.txt" 2>&1 || true
  adb logcat -d -v threadtime > "$OUT/logcat-anterior.txt" 2>&1 || true
  adb shell am force-stop "$PACKAGE" || true
  adb logcat -c || true
fi

echo "Instalando ${APK}" | tee "$OUT/install.txt"
adb install -r -g "$APK" >> "$OUT/install.txt" 2>&1
INSTALL_STATUS=$?
echo "install_status=${INSTALL_STATUS}" | tee -a "$OUT/resumo.txt" "$OUT/install.txt"

adb shell dumpsys package "$PACKAGE" > "$OUT/package.txt" 2>&1 || true
grep -E 'versionCode=|versionName=|firstInstallTime=|lastUpdateTime=' "$OUT/package.txt" >> "$OUT/resumo.txt" || true

if [ "$INSTALL_STATUS" -ne 0 ]; then
  adb logcat -d -v threadtime > "$OUT/logcat-completo.txt" 2>&1 || true
  adb exec-out screencap -p > "$OUT/screenshot-install-falhou.png" || true
  exit 0
fi

adb shell am force-stop "$PACKAGE" || true
adb logcat -c || true
date -u '+antes_start_utc=%Y-%m-%dT%H:%M:%SZ' >> "$OUT/resumo.txt"
adb shell am start -W -n "${PACKAGE}/.MainActivity" > "$OUT/am-start.txt" 2>&1 || true
cat "$OUT/am-start.txt" >> "$OUT/resumo.txt"
# O Pixel Launcher do emulador as vezes abre dialogo ANR por cima do app.
# Fecha somente esse dialogo conhecido, sem tocar no aplicativo testado.
if adb shell dumpsys window windows 2>/dev/null | grep -qi 'Application Not Responding: com.google.android.apps.nexuslauncher'; then
  adb shell input tap 300 1360 || true
  sleep 2
fi

for SECOND in 2 5 10 20 35; do
  case "$SECOND" in
    2) sleep 2 ;;
    5) sleep 3 ;;
    10) sleep 5 ;;
    20) sleep 10 ;;
    35) sleep 15 ;;
  esac
  adb exec-out screencap -p > "$OUT/screenshot-${SECOND}s.png" || true
  {
    echo "--- ${SECOND}s ---"
    echo -n "pid="
    adb shell pidof "$PACKAGE" || true
    adb shell dumpsys activity activities 2>/dev/null | grep -E 'topResumedActivity|ResumedActivity|mResumedActivity' | head -n 5 || true
    adb shell dumpsys window windows 2>/dev/null | grep -E 'mCurrentFocus|mFocusedApp' | head -n 5 || true
  } >> "$OUT/estado-processo.txt" 2>&1
done

adb shell uiautomator dump /sdcard/window_dump.xml > "$OUT/uiautomator.txt" 2>&1 || true
adb pull /sdcard/window_dump.xml "$OUT/window-dump.xml" >> "$OUT/uiautomator.txt" 2>&1 || true
adb shell dumpsys activity top > "$OUT/activity-top.txt" 2>&1 || true
adb shell dumpsys window windows > "$OUT/window-windows.txt" 2>&1 || true
adb shell dumpsys SurfaceFlinger --list > "$OUT/surfaceflinger-list.txt" 2>&1 || true
adb shell dumpsys gfxinfo "$PACKAGE" framestats > "$OUT/gfxinfo.txt" 2>&1 || true
PID="$(adb shell pidof "$PACKAGE" | tr -d '\r' | awk '{print $1}')"
echo "pid_devtools=${PID}" >> "$OUT/resumo.txt"
if [ -n "$PID" ]; then
  adb forward tcp:9222 "localabstract:webview_devtools_remote_${PID}" > "$OUT/devtools-forward.txt" 2>&1 || true
  curl -sS http://127.0.0.1:9222/json/list > "$OUT/devtools-targets.json" 2> "$OUT/devtools-curl.txt" || true
  node .github/scripts/webview-dom.mjs "$OUT/webview-dom.json" > "$OUT/webview-dom-resumo.txt" 2>&1 || true
  adb exec-out screencap -p > "$OUT/screenshot-apos-reload.png" || true
  node .github/scripts/webview-dom.mjs "$OUT/hide-splash.json" hide-splash > "$OUT/hide-splash.txt" 2>&1 || true
  adb exec-out screencap -p > "$OUT/screenshot-apos-hide-splash.png" || true
  adb shell dumpsys activity top > "$OUT/activity-top-apos-hide-splash.txt" 2>&1 || true
  node .github/scripts/webview-dom.mjs "$OUT/reset-islands.json" reset-islands > "$OUT/reset-islands.txt" 2>&1 || true
  adb exec-out screencap -p > "$OUT/screenshot-apos-reset-islands.png" || true
  adb shell dumpsys activity top > "$OUT/activity-top-apos-reset-islands.txt" 2>&1 || true
  adb forward --remove tcp:9222 >> "$OUT/devtools-forward.txt" 2>&1 || true
fi
adb shell dumpsys activity processes > "$OUT/activity-processes.txt" 2>&1 || true
adb shell dumpsys activity exit-info "$PACKAGE" > "$OUT/exit-info.txt" 2>&1 || true
adb shell ps -A > "$OUT/ps.txt" 2>&1 || true
adb logcat -d -v threadtime > "$OUT/logcat-completo.txt" 2>&1 || true
adb logcat -d -b crash -v threadtime > "$OUT/logcat-crash.txt" 2>&1 || true
adb logcat -d -b events -v threadtime > "$OUT/logcat-events.txt" 2>&1 || true

{
  echo "--- fim ---"
  date -u '+fim_utc=%Y-%m-%dT%H:%M:%SZ'
  echo -n "pid_final="
  adb shell pidof "$PACKAGE" || true
  grep -E 'topResumedActivity|ResumedActivity|mResumedActivity' "$OUT/estado-processo.txt" | tail -n 5 || true
  echo "linhas_logcat=$(wc -l < "$OUT/logcat-completo.txt")"
  echo "linhas_crash=$(wc -l < "$OUT/logcat-crash.txt")"
} >> "$OUT/resumo.txt"

cat "$OUT/resumo.txt"
echo "--- ultimas linhas do logcat ---"
tail -n 120 "$OUT/logcat-completo.txt" || true
exit 0

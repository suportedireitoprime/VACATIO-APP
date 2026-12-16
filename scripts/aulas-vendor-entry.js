// Bibliotecas da aula do artigo, empacotadas para o player estático
// (public/aulas-artigo/player.html) e carregadas só ao abrir a aula.
// GSAP completo é gratuito no npm, incluindo DrawSVG, MotionPath e Draggable.
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Draggable } from 'gsap/Draggable';
import { annotate } from 'rough-notation';
import rough from 'roughjs';
import { getStroke } from 'perfect-freehand';
import { animate, stagger } from 'animejs';
import Vivus from 'vivus';
import confetti from 'canvas-confetti';
import { Howl } from 'howler';
import LeaderLine from 'leader-line-new';
import { DotLottie } from '@lottiefiles/dotlottie-web';

gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin, Draggable);

window.AulasVendor = {
  gsap, annotate, rough, getStroke, animate, stagger, Vivus, confetti, Howl, LeaderLine, DotLottie,
};

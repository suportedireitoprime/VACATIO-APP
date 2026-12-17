import { Suspense } from 'react';
import { lazyWithRetry as lazy } from '@/lib/lazyWithRetry';
import { useNavigate, useSearchParams } from 'react-router-dom';

const AssistenteOverlay = lazy(() => import('@/components/vademecum/AssistenteOverlay'));

// Rota própria do Chat Jurídico, o chat de mandar mensagem dentro do
// aplicativo. Reaproveita o mesmo componente do overlay, em tela cheia
// dentro do layout desktop, sem duplicar a lógica de chat.
const ChatJuridico = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const pergunta = params.get('pergunta') || '';
  return (
    <Suspense fallback={null}>
      <AssistenteOverlay
        open
        embedded
        initialInput={pergunta}
        onClose={() => {
          if (window.history.length > 1) navigate(-1);
          else navigate('/');
        }}
      />
    </Suspense>
  );
};

export default ChatJuridico;

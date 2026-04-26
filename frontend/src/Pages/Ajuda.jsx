import PlaceholderPage from './PlaceholderPage'
export default function Ajuda() {
  return <PlaceholderPage icon="❓" title="Central de Ajuda" badge="Suporte" description="Documentação, tutoriais em vídeo e suporte ao vivo. Encontre respostas rápidas ou fale diretamente com nossa equipe." color="#7888a8"
    items={[
      { icon:'📖', label:'Documentação', desc:'Guias completos para cada funcionalidade.' },
      { icon:'🎥', label:'Vídeo Tutoriais', desc:'Aprenda com exemplos passo a passo.' },
      { icon:'💬', label:'Chat ao Vivo', desc:'Nossa equipe responde em minutos.' },
      { icon:'🐛', label:'Reportar Bug', desc:'Ajude-nos a melhorar o sistema.' },
    ]} />
}

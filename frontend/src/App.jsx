// App.jsx — DKW Platform v5
// Adiciona AuthProvider e gate de login antes de renderizar o sistema.
import { useState } from 'react'
import { AuthProvider, useAuth } from './store/authStore'
import { ThemeProvider }         from './store/themeStore'
import { EntityProvider }        from './store/entityStore'
import { DealsProvider }         from './store/dealsStore'
import { AutomationsProvider }   from './store/automationsStore'
import { VoiceProvider }         from './store/voiceStore'
import { ChannelProvider }       from './store/channelStore'
import { NavigationProvider }    from './store/navStore'
import Layout                    from './components/Layout/Layout'
import Login                     from './Pages/Login'

import Dashboard         from './Pages/Dashboard'
import CRM               from './Pages/CRM'
import Automacoes        from './Pages/Automacoes'
import Relatorios        from './Pages/Relatorios'
import Conversas         from './Pages/Conversas'
import DSVoice           from './Pages/DSVoice'
import CentralAtividades from './Pages/CentralAtividades'
import Ligacoes          from './Pages/Ligacoes'
import Contatos          from './Pages/Contatos'
import DSTrack           from './Pages/DSTrack'
import Configuracoes     from './Pages/Configuracoes'
import Ajuda             from './Pages/Ajuda'
import Gatilhos          from './Pages/Gatilhos'
import Parceiros         from './Pages/Parceiros'

export const PAGES = {
  inicio:             { title: 'Início',                component: Dashboard         },
  relatorios:         { title: 'Relatórios',             component: Relatorios        },
  conversas:          { title: 'Conversas',              component: Conversas         },
  dsvoice:            { title: 'DS Voice',               component: DSVoice           },
  negocios:           { title: 'CRM — Negócios',         component: CRM               },
  central_atividades: { title: 'Central de Atividades',  component: CentralAtividades },
  ligacoes:           { title: 'Ligações',               component: Ligacoes          },
  contatos:           { title: 'Contatos',               component: Contatos          },
  dstrack:            { title: 'DS Track',               component: DSTrack           },
  configuracoes:      { title: 'Configurações',          component: Configuracoes     },
  ajuda:              { title: 'Ajuda',                  component: Ajuda             },
  automacoes:         { title: 'Automações — Fluxos',    component: Automacoes        },
  gatilhos:           { title: 'Automações — Gatilhos',  component: Gatilhos          },
  parceiros:          { title: 'Parceiros',              component: Parceiros         },
}

function AppInner() {
  const { isAuthenticated } = useAuth()
  const [page, setPage]     = useState('inicio')
  const { title, component: Page } = PAGES[page] ?? PAGES.inicio

  if (!isAuthenticated) return <Login />

  return (
    <EntityProvider>
      <DealsProvider>
        <AutomationsProvider>
          <VoiceProvider>
            <ChannelProvider>
              <NavigationProvider onNavigate={setPage}>
                <Layout pageTitle={title} onNavigate={setPage} currentPage={page}>
                  <Page />
                </Layout>
              </NavigationProvider>
            </ChannelProvider>
          </VoiceProvider>
        </AutomationsProvider>
      </DealsProvider>
    </EntityProvider>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </ThemeProvider>
  )
}

import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import './style.css'

const isAndroid = Capacitor.getPlatform() === 'android'
const webMessage = 'Abra o aplicativo no Android para testar as notificações nativas.'
const permissionLabels = {
  granted: 'Permissão concedida',
  denied: 'Permissão negada',
}
const deniedMessage = 'Permissão de notificações negada. Você pode ativá-las nas configurações do Android.'

function nextNotificationId() {
  const key = 'speakup.notificationId'
  const id = Number(localStorage.getItem(key) || 0) % 2147483647 + 1
  localStorage.setItem(key, String(id))
  return id
}

async function cancelReminders() {
  const { notifications } = await LocalNotifications.getPending()
  const { notifications: delivered } = await LocalNotifications.getDeliveredNotifications()
  const deliveredIds = new Set(delivered.map(({ id }) => id))
  const reminders = notifications
    .filter(({ id, schedule }) => schedule && !deliveredIds.has(id))
    .map(({ id }) => ({ id }))

  if (!reminders.length) return 'Nenhum lembrete agendado.'
  await LocalNotifications.cancel({ notifications: reminders })
  return 'Lembretes cancelados.'
}

function App() {
  const [permission, setPermission] = useState('prompt')
  const [message, setMessage] = useState(isAndroid ? 'Escolha uma ação para começar.' : webMessage)
  const [seconds, setSeconds] = useState(5)
  const [busy, setBusy] = useState(isAndroid)

  useEffect(() => {
    if (!isAndroid) return

    async function refreshPermission(initial = false) {
      try {
        const { display } = await LocalNotifications.checkPermissions()
        setPermission(display)
      } catch {
        setMessage('Não foi possível verificar a permissão de notificações.')
      } finally {
        if (initial === true) setBusy(false)
      }
    }

    refreshPermission(true)
    window.addEventListener('focus', refreshPermission)
    return () => window.removeEventListener('focus', refreshPermission)
  }, [])

  async function runAction(action, errorMessage) {
    setBusy(true)
    try {
      setMessage(await action())
    } catch {
      setMessage(errorMessage)
    } finally {
      setBusy(false)
    }
  }

  function activate() {
    return runAction(async () => {
      const { display } = await LocalNotifications.requestPermissions()
      setPermission(display)
      if (display === 'granted') return 'Notificações ativadas com sucesso.'
      return display === 'denied' ? deniedMessage : 'Permissão de notificações pendente.'
    }, 'Não foi possível solicitar a permissão de notificações.')
  }

  function notify(delay = 0) {
    return runAction(async () => {
      const { display } = await LocalNotifications.checkPermissions()
      setPermission(display)
      if (display === 'denied') return deniedMessage
      if (display !== 'granted') return 'Ative as notificações para continuar.'

      const notification = delay
        ? {
            title: 'Seu inglês está esperando! 🇬🇧',
            body: 'Reserve alguns minutos para praticar inglês hoje.',
            schedule: { at: new Date(Date.now() + delay * 1000) },
          }
        : {
            title: 'SpeakUp — Hora de praticar!',
            body: 'Que tal aprender uma nova palavra em inglês agora?',
          }

      await LocalNotifications.schedule({
        notifications: [{ ...notification, id: nextNotificationId(), isExactNotification: false }],
      })

      return delay
        ? `Lembrete agendado para daqui a ${delay} segundos. O Android pode atrasar a entrega.`
        : 'Notificação enviada.'
    }, delay ? 'Não foi possível agendar o lembrete.' : 'Não foi possível enviar a notificação.')
  }

  const disabled = !isAndroid || busy

  return (
    <main className="app">
      <header>
        <div className="brand-mark" aria-hidden="true"><span>EN</span></div>
        <h1>SpeakUp <span>Idiomas</span></h1>
        <p>Um pouco de inglês todos os dias.</p>
      </header>

      <section className="panel" aria-labelledby="notifications-heading">
        <div className="permission">
          <h2 id="notifications-heading">Notificações</h2>
          <p className="permission-label" data-state={permission}>
            {isAndroid ? permissionLabels[permission] || 'Permissão pendente' : 'Disponível no Android'}
          </p>
        </div>
        <div className="actions">
          <button className="secondary" onClick={activate} disabled={disabled || permission === 'granted'}>
            Ativar notificações
          </button>
          <button onClick={() => notify()} disabled={disabled}>Praticar agora</button>
        </div>

        <div className="reminder">
          <fieldset>
            <legend>Tempo do lembrete</legend>
            <div className="options">
              {[5, 10, 15].map((value) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="delay"
                    value={value}
                    checked={seconds === value}
                    onChange={() => setSeconds(value)}
                  />
                  <span>{value} segundos</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="actions">
            <button onClick={() => notify(seconds)} disabled={disabled}>Agendar lembrete</button>
            <button className="secondary" onClick={() => runAction(cancelReminders, 'Não foi possível cancelar os lembretes.')} disabled={disabled}>
              Cancelar lembretes
            </button>
          </div>
        </div>
        <p className="status" role="status">{message}</p>
      </section>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)


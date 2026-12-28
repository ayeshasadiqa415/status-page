import { connection } from 'next/server'
import { isActive } from '../../lib/status.js'
import { store } from '../../lib/store.js'
import { signOut } from './actions'
import { ReportForm, SignInForm, UpdateForm } from './forms'
import { isSignedIn } from './session.js'

export const metadata = { title: 'Report incidents', robots: { index: false } }

export default async function AdminPage() {
  await connection()

  if (!process.env.STATUS_API_TOKEN) {
    return (
      <>
        <h1>Reporting is switched off</h1>
        <p>
          Set <code>STATUS_API_TOKEN</code> and restart the server to sign in here.
        </p>
      </>
    )
  }
  if (!(await isSignedIn())) {
    return (
      <>
        <h1>Team sign-in</h1>
        <SignInForm />
      </>
    )
  }

  const { components, incidents } = await store.read()
  const active = incidents.filter(isActive)

  return (
    <>
      <div className="title-row">
        <h1>Report incidents</h1>
        <form action={signOut}>
          <button className="secondary">Sign out</button>
        </form>
      </div>
      {active.length > 0 && (
        <section aria-labelledby="open">
          <h2 id="open">Current incidents</h2>
          <div className="stack">
            {active.map((incident) => (
              <UpdateForm key={incident.id} incident={incident} />
            ))}
          </div>
        </section>
      )}
      <section aria-labelledby="new">
        <h2 id="new">New incident</h2>
        <ReportForm components={components} />
      </section>
    </>
  )
}

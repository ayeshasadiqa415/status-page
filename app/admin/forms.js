'use client'

import { useActionState } from 'react'
import { postUpdate, reportIncident, signIn } from './actions'

const STAGE_OPTIONS = ['investigating', 'identified', 'monitoring', 'resolved']

function Result({ state, success }) {
  if (state.errors) {
    return (
      <ul className="errors" role="alert">
        {state.errors.map((error) => (
          <li key={error}>{error}</li>
        ))}
      </ul>
    )
  }
  return state.done ? <p role="status">{success}</p> : null
}

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, {})
  return (
    <form action={action} className="form">
      <label>
        Access token
        <input type="password" name="token" autoComplete="current-password" required />
      </label>
      <Result state={state} />
      <button disabled={pending}>Sign in</button>
    </form>
  )
}

export function ReportForm({ components }) {
  const [state, action, pending] = useActionState(reportIncident, {})
  const values = state.values ?? {}
  return (
    // A new key per result makes the fields pick up the values that were sent, or start empty after success.
    <form action={action} className="form" key={JSON.stringify(state)}>
      <label>
        Title
        <input name="title" defaultValue={values.title} maxLength={120} required />
      </label>
      <fieldset>
        <legend>Affected services</legend>
        {components.map(({ id, name }) => (
          <label key={id} className="check">
            <input type="checkbox" name="componentIds" value={id} defaultChecked={values.componentIds?.includes(id)} />
            {name}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>How bad is it?</legend>
        <label className="check">
          <input type="radio" name="impact" value="degraded" defaultChecked={values.impact !== 'outage'} />
          Slow or unreliable
        </label>
        <label className="check">
          <input type="radio" name="impact" value="outage" defaultChecked={values.impact === 'outage'} />
          Down
        </label>
      </fieldset>
      <label>
        Message for visitors
        <textarea name="message" rows={3} defaultValue={values.message} maxLength={2000} required />
      </label>
      <Result state={state} success="The incident is now public." />
      <button disabled={pending}>Report incident</button>
    </form>
  )
}

export function UpdateForm({ incident }) {
  const [state, action, pending] = useActionState(postUpdate.bind(null, incident.id), {})
  const stage = state.values?.stage ?? incident.updates.at(-1).stage
  return (
    <form action={action} className="form" key={`${incident.updates.length}-${JSON.stringify(state)}`}>
      <h3>{incident.title}</h3>
      <label>
        Stage
        <select name="stage" defaultValue={stage}>
          {STAGE_OPTIONS.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label>
        Message for visitors
        <textarea name="message" rows={2} defaultValue={state.values?.message} maxLength={2000} required />
      </label>
      <Result state={state} success="The update is now public." />
      <button disabled={pending}>Post update</button>
    </form>
  )
}

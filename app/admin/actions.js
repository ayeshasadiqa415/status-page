'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { isValidToken, sessionValue } from '../../lib/auth.js'
import { NotFoundError, ValidationError } from '../../lib/incidents.js'
import { store } from '../../lib/store.js'
import { isSignedIn, SESSION_COOKIE } from './session.js'

export async function signIn(_previous, form) {
  if (!isValidToken(form.get('token'))) return { errors: ['That token is not right.'] }
  ;(await cookies()).set(SESSION_COOKIE, sessionValue(), {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 8,
    path: '/admin',
  })
  revalidatePath('/admin')
  return {}
}

export async function signOut() {
  ;(await cookies()).delete({ name: SESSION_COOKIE, path: '/admin' })
  revalidatePath('/admin')
}

/** Actions can be called directly, so each one checks the session itself. */
async function change(values, action) {
  if (!(await isSignedIn())) return { errors: ['Your sign-in has expired. Reload the page.'], values }
  try {
    await action(values)
  } catch (error) {
    if (error instanceof ValidationError) return { errors: error.problems, values }
    if (error instanceof NotFoundError) return { errors: [error.message], values }
    throw error
  }
  revalidatePath('/', 'layout')
  return { done: true }
}

export async function reportIncident(_previous, form) {
  const values = {
    title: form.get('title'),
    impact: form.get('impact'),
    componentIds: form.getAll('componentIds'),
    message: form.get('message'),
  }
  return change(values, (input) => store.addIncident(input))
}

export async function postUpdate(id, _previous, form) {
  const values = { stage: form.get('stage'), message: form.get('message') }
  return change(values, (input) => store.updateIncident(id, input))
}

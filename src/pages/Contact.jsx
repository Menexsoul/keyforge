import { useState } from 'react'
import { usePageTitle } from '../lib/usePageTitle'
import { btnPrimary } from '../lib/ui'

const SUBJECTS = ['Question sur un modèle', 'Conseil pour choisir un switch', 'Suivi de commande', 'Autre']

const EMPTY = { name: '', email: '', subject: SUBJECTS[0], message: '' }

/** Règles de validation, avec des messages en français (au lieu de ceux du navigateur). */
function validate(values) {
  const errors = {}
  if (values.name.trim().length < 2) errors.name = 'Indiquez votre nom (2 caractères minimum).'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    errors.email = 'Indiquez une adresse e-mail valide, par exemple nom@exemple.fr.'
  if (values.message.trim().length < 10) errors.message = 'Votre message doit faire au moins 10 caractères.'
  return errors
}

const inputClass = (hasError) =>
  `mt-2 block w-full rounded-md border bg-surface px-3 py-2.5 text-ink placeholder:text-ink-muted ${
    hasError ? 'border-danger' : 'border-line'
  }`

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-erreur`} className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export default function Contact() {
  usePageTitle('Contact')
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  const update = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }))

  // Aucun serveur : le message n'est envoyé nulle part, on simule la confirmation.
  const submit = (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      document.getElementById(first)?.focus()
      return
    }
    setSent(true)
  }

  const aria = (name) => ({
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-erreur` : undefined,
  })

  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-[2fr_3fr]">
      <div>
        <p className="label text-molten">Contact</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">Une question ?</h1>
        <p className="mt-4 text-ink-muted">
          Un doute entre deux switchs, une couleur introuvable ? Écrivez-nous, l’atelier répond sous 48 h.
        </p>
        <p className="mt-6 rounded-md border border-line bg-surface p-4 text-sm text-ink-muted">
          Site de démonstration : le formulaire est vérifié dans votre navigateur, mais aucun message n’est envoyé ni
          enregistré.
        </p>
      </div>

      {sent ? (
        <div role="status" className="self-start rounded-lg border border-success p-8">
          <h2 className="font-display text-2xl font-semibold">Merci, {values.name.trim()} !</h2>
          <p className="mt-2 text-ink-muted">
            Votre message a bien été pris en compte. Nous vous répondrons à {values.email}.
          </p>
          <button
            type="button"
            className="mt-6 text-sm font-semibold text-molten hover:underline"
            onClick={() => {
              setValues(EMPTY)
              setSent(false)
            }}
          >
            Écrire un autre message
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-6 rounded-lg border border-line bg-surface p-6 sm:p-8">
          <Field id="name" label="Nom" error={errors.name}>
            <input
              id="name"
              name="name"
              autoComplete="name"
              value={values.name}
              onChange={update}
              className={inputClass(errors.name)}
              {...aria('name')}
            />
          </Field>
          <Field id="email" label="E-mail" error={errors.email}>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={update}
              className={inputClass(errors.email)}
              {...aria('email')}
            />
          </Field>
          <Field id="subject" label="Sujet">
            <select id="subject" name="subject" value={values.subject} onChange={update} className={inputClass(false)}>
              {SUBJECTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field id="message" label="Message" error={errors.message}>
            <textarea
              id="message"
              name="message"
              rows={6}
              value={values.message}
              onChange={update}
              className={inputClass(errors.message)}
              {...aria('message')}
            />
          </Field>
          <button type="submit" className={`${btnPrimary} w-full sm:w-auto`}>
            Envoyer le message
          </button>
        </form>
      )}
    </div>
  )
}

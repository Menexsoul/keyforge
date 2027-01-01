import { useEffect, useRef, useState } from 'react'
import { focusHeading, usePageMeta } from '../lib/usePageMeta'
import { btnPrimary } from '../lib/ui'

const SUBJECTS = ['Question sur un modèle', 'Conseil pour choisir un switch', 'Autre']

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
    hasError ? 'border-danger' : 'border-line-strong'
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
  usePageMeta('contact')
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const wasSent = useRef(false)

  // Le formulaire laisse place à la confirmation, et inversement : le focus suit.
  useEffect(() => {
    if (sent) focusHeading('#confirmation')
    else if (wasSent.current) document.getElementById('name').focus()
    wasSent.current = sent
  }, [sent])

  const update = (e) => {
    const { name, value } = e.target
    const next = { ...values, [name]: value }
    setValues(next)
    // Une erreur affichée disparaît dès que le champ est corrigé. Aucune nouvelle erreur pendant la saisie.
    if (errors[name] && !validate(next)[name]) setErrors({ ...errors, [name]: undefined })
  }

  // Aucun serveur : le message n'est envoyé nulle part, on montre seulement la vérification.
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
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">Une question&nbsp;?</h1>
        <p className="mt-4 text-ink-muted">
          Un doute entre deux switchs, une couleur introuvable&nbsp;? C’est ici que vous écririez à l’atelier.
        </p>
        <p className="mt-6 rounded-md border border-line bg-surface p-4 text-sm text-ink-muted">
          KeyForge est une marque fictive&nbsp;: le formulaire est vérifié dans votre navigateur, mais aucun message
          n’est envoyé ni enregistré.
        </p>
      </div>

      {sent ? (
        <div className="self-start rounded-lg border border-success p-8">
          <h2 id="confirmation" className="font-display text-2xl font-semibold">
            Formulaire bien rempli
          </h2>
          <p className="mt-2 text-ink-muted">
            Sur un vrai site, votre message partirait maintenant. Ici, rien n’a été envoyé ni enregistré.
          </p>
          <button
            type="button"
            className="mt-6 text-sm font-semibold text-molten hover:underline"
            onClick={() => {
              setValues(EMPTY)
              setSent(false)
            }}
          >
            Refaire un essai
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-6 rounded-lg border border-line bg-surface p-6 sm:p-8">
          <p className="text-sm text-ink-muted">Tous les champs sont obligatoires.</p>
          <Field id="name" label="Nom" error={errors.name}>
            <input
              id="name"
              name="name"
              required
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
              required
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={update}
              className={inputClass(errors.email)}
              {...aria('email')}
            />
          </Field>
          <Field id="subject" label="Sujet">
            {/* aria-required : « required » exigerait un premier choix vide, or un sujet est toujours sélectionné */}
            <select
              id="subject"
              name="subject"
              aria-required="true"
              value={values.subject}
              onChange={update}
              className={inputClass(false)}
            >
              {SUBJECTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field id="message" label="Message" error={errors.message}>
            <textarea
              id="message"
              name="message"
              required
              rows={6}
              value={values.message}
              onChange={update}
              className={inputClass(errors.message)}
              {...aria('message')}
            />
          </Field>
          <button type="submit" className={`${btnPrimary} w-full sm:w-auto`}>
            Tester le formulaire
          </button>
        </form>
      )}
    </div>
  )
}

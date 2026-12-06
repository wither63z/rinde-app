import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const credentials = z.object({
  email: z.email('Escribe un correo válido').trim(),
  password: z.string().min(1, 'Escribe la contraseña'),
})
type Credentials = z.infer<typeof credentials>

interface Props {
  signIn: (credentials: Credentials) => Promise<void>
  signUp: (credentials: Credentials) => Promise<{ confirmationRequired: boolean }>
}

export function AuthForm({ signIn, signUp }: Props) {
  const [registering, setRegistering] = useState(false)
  const [status, setStatus] = useState('')
  const { register, handleSubmit, setError, clearErrors, formState } = useForm<Credentials>({
    resolver: zodResolver(credentials),
  })
  const submit = handleSubmit(async (data) => {
    setStatus('')
    if (registering && data.password.length < 8) {
      setError('password', { message: 'Usa al menos 8 caracteres.' })
      return
    }
    try {
      if (registering) {
        const result = await signUp(data)
        setStatus(result.confirmationRequired ? 'Revisa tu correo para confirmar la cuenta.' : 'Cuenta creada.')
      } else {
        await signIn(data)
        setStatus('Sesión iniciada.')
      }
    } catch {
      setError('root', { message: registering ? 'No se pudo crear la cuenta.' : 'No se pudo iniciar sesión. Revisa el correo y la contraseña.' })
    }
  })

  return (
    <form onSubmit={submit} noValidate className="panel-rinde space-y-3">
      <h2 className="titular text-2xl">{registering ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
      <label className="block">Correo
        <input {...register('email')} type="email" autoComplete="email" className="control-rinde" />
        {formState.errors.email && <span className="text-aviso">{formState.errors.email.message}</span>}
      </label>
      <label className="block">Contraseña
        <input {...register('password')} type="password" autoComplete={registering ? 'new-password' : 'current-password'}
          className="control-rinde" />
        {formState.errors.password && <span className="text-aviso">{formState.errors.password.message}</span>}
      </label>
      {formState.errors.root && <p role="alert">{formState.errors.root.message}</p>}
      <p role="status">{status}</p>
      <button type="submit" disabled={formState.isSubmitting} className="boton-rinde">
        {registering ? 'Registrarme' : 'Entrar'}
      </button>
      <button type="button" disabled={formState.isSubmitting} className="min-h-11 font-semibold underline" onClick={() => {
        setRegistering(!registering)
        setStatus('')
        clearErrors()
      }}>{registering ? 'Ya tengo cuenta' : 'Crear una cuenta'}</button>
    </form>
  )
}

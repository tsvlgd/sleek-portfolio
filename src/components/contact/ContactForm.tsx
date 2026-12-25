'use client';

import { contactConfig } from '@/config/Contact';
import { useUmami } from '@/hooks/use-umami';
import { cn } from '@/lib/utils';
import {
  ArrowRight,
  Check,
  Loader2,
  type LucideIcon,
  Mail,
  MessageCircle,
  User,
} from 'lucide-react';
import { type FormEvent, ReactNode, useEffect, useState } from 'react';

import { EmailControl } from './EmailControl';

type FieldName = 'name' | 'email' | 'message';
type Values = Record<FieldName, string>;
type Errors = Partial<Values>;

const NAMES: readonly FieldName[] = ['name', 'email', 'message'];
const EMAIL =
  /^(?!\.)(?!.*\.\.)[a-z0-9_'+\-.]*[a-z0-9_+-]@([a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/i;

/**
 * The same limits the API enforces, which has the last word. Three rules in
 * plain code: a form library and a schema parser for them made the form too
 * heavy to ship with the page, and a form that arrives late is a form that is
 * sometimes not there.
 */
function check({ name, email, message }: Values): Errors {
  const errors: Errors = {};
  if (name.length < 2) errors.name = 'Name must be at least 2 characters.';
  else if (name.length > 100)
    errors.name = 'Name must not exceed 100 characters.';
  if (!EMAIL.test(email)) errors.email = 'Please enter a valid email address.';
  if (message.length < 10)
    errors.message = 'Message must be at least 10 characters.';
  else if (message.length > 1000)
    errors.message = 'Message must not exceed 1000 characters.';
  return errors;
}

function read(form: HTMLFormElement): Values {
  const data = new FormData(form);
  const value = (name: FieldName) => String(data.get(name) ?? '').trim();
  return {
    name: value('name'),
    email: value('email'),
    message: value('message'),
  };
}

const copy = contactConfig.form;

/** 16px on phones, or iOS zooms the page in when a field takes focus. */
const inputStyle =
  'placeholder:text-muted-foreground w-full min-w-0 bg-transparent py-3.5 text-base leading-6 outline-none sm:text-[15px]';

/**
 * One ruled line of the form: icon, label, input. The line itself shows focus
 * and error, so there is no box inside the panel.
 */
function Field({
  name,
  icon: Icon,
  error,
  className,
  children,
}: {
  name: FieldName;
  icon: LucideIcon;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'border-border has-focus-visible:outline-ring grid grid-cols-[1.125rem_auto_minmax(0,1fr)] gap-x-3 border-b px-4 -outline-offset-2 has-focus-visible:outline-2 sm:px-5',
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        strokeWidth={1.75}
        className="text-muted-foreground mt-[1.0625rem] size-[18px]"
      />
      <label
        htmlFor={`contact-${name}`}
        className="type-ui text-foreground pt-4"
      >
        {copy.labels[name]}
      </label>
      {children}
      {error ? (
        <p
          id={`contact-${name}-error`}
          role="alert"
          className="type-note text-destructive col-start-3 pb-3"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** What happened to the last message, said in place beside the button. */
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const { trackEvent } = useUmami();
  const [errors, setErrors] = useState<Errors>({});
  /** After a first try, a mistake clears as soon as it is corrected. */
  const [tried, setTried] = useState(false);
  // The form is in the page before its script is. Until then the button waits,
  // so an early press cannot reload the page and lose the message.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = read(form);
    const found = check(data);
    setErrors(found);
    setTried(true);
    const first = NAMES.find((name) => found[name]);
    if (first) {
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    setIsSubmitting(true);
    setResult(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const body = await response.json();

      trackEvent({
        name: 'form_submit',
        data: { formId: 'contact', success: response.ok },
      });

      if (response.ok) {
        setResult({ ok: true, text: copy.successMessage });
        form.reset();
        setTried(false);
      } else {
        trackEvent({
          name: 'form_error',
          data: { formId: 'contact', errorType: 'request_failed' },
        });
        setResult({
          ok: false,
          // Only the rate limit says something a visitor can act on.
          text: response.status === 429 ? body.error : copy.errorMessage,
        });
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      trackEvent({
        name: 'form_submit',
        data: { formId: 'contact', success: false },
      });
      trackEvent({
        name: 'form_error',
        data: { formId: 'contact', errorType: 'network_error' },
      });
      setResult({ ok: false, text: copy.errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  const field = (name: FieldName) => ({
    id: `contact-${name}`,
    name,
    placeholder: copy.placeholders[name],
    'aria-required': true,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
    className: inputStyle,
    // Mail and password extensions write attributes on fields before React
    // starts, which would otherwise be reported as a hydration mismatch.
    suppressHydrationWarning: true,
  });

  return (
    <form
      method="post"
      onSubmit={onSubmit}
      onInput={(event) => {
        if (tried) setErrors(check(read(event.currentTarget)));
      }}
      noValidate
    >
      <div className="grid sm:grid-cols-2">
        <Field
          name="name"
          icon={User}
          error={errors.name}
          className="sm:border-r"
        >
          <input autoComplete="name" {...field('name')} />
        </Field>
        <Field name="email" icon={Mail} error={errors.email}>
          <input type="email" autoComplete="email" {...field('email')} />
        </Field>
      </div>
      <Field name="message" icon={MessageCircle} error={errors.message}>
        {/* Two lines at rest, and it grows with what is written. */}
        <textarea
          rows={2}
          {...field('message')}
          className={cn(
            inputStyle,
            'field-sizing-content max-h-64 min-h-[4.75rem] resize-none',
          )}
        />
      </Field>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 sm:px-5">
        <button
          type="submit"
          disabled={!ready || isSubmitting}
          className="group type-ui bg-primary text-primary-foreground inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-5 transition-transform hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60"
        >
          {isSubmitting ? copy.submitPending : copy.submitIdle}
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          )}
        </button>
        <p
          role="status"
          className="type-note min-w-0 max-sm:order-last max-sm:basis-full sm:flex-1"
        >
          {result ? (
            <span
              className={cn(
                'inline-flex items-center gap-1.5',
                result.ok ? 'text-foreground' : 'text-destructive',
              )}
            >
              {result.ok ? (
                <Check
                  className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
              ) : null}
              {result.text}
            </span>
          ) : null}
        </p>
        <EmailControl />
      </div>
    </form>
  );
}

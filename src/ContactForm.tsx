import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';

type FormState = 'idle' | 'sending' | 'success' | 'error' | 'unconfigured';

const API_URL = import.meta.env.VITE_CONTACT_API_URL?.trim();

export default function ContactForm() {
  const [state, setState] = useState<FormState>('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!API_URL) {
      setState('unconfigured');
      setMessage('The enquiry form is not connected yet. Please email robintechnologies254@gmail.com or use WhatsApp while we complete setup.');
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      subject: String(formData.get('subject') ?? ''),
      message: String(formData.get('message') ?? ''),
      website: String(formData.get('website') ?? ''),
    };

    setState('sending');
    setMessage('Sending your enquiry…');
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(30_000),
      });
      const result = await response.json().catch(() => ({})) as {
        code?: string;
        ok?: boolean;
        error?: string;
        acknowledgement?: string;
      };

      if (!response.ok) {
        if (result.code === 'email_not_configured') {
          setState('unconfigured');
          setMessage('The email service is not configured yet. Please email robintechnologies254@gmail.com or contact us on WhatsApp.');
          return;
        }
        setState('error');
        setMessage(result.error || 'We could not send your enquiry. Please try again later.');
        return;
      }

      if (result.ok !== true || !['sent', 'not-sent'].includes(result.acknowledgement ?? '')) {
        setState('error');
        setMessage('The enquiry service returned an unexpected response. Please contact us by email or WhatsApp before trying again.');
        return;
      }

      form.reset();
      setState('success');
      setMessage(
        result.acknowledgement === 'not-sent'
          ? 'Your enquiry was delivered to Robin Technologies, but the automatic confirmation email could not be sent.'
          : 'Thank you. Your enquiry has been received and a confirmation email has been sent.',
      );
    } catch (error) {
      setState('error');
      if (error instanceof DOMException && error.name === 'TimeoutError') {
        setMessage('We did not receive a response in time. Please check your email or WhatsApp before submitting again, to avoid sending a duplicate enquiry.');
      } else {
        setMessage('We could not reach the enquiry service. Please try again later or contact us by email or WhatsApp.');
      }
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} aria-label="Send an enquiry to Robin Technologies" aria-busy={state === 'sending'}>
      <div className="form-row">
        <label>Name<input name="name" type="text" autoComplete="name" minLength={2} maxLength={100} required /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      </div>
      <label>What would you like to discuss?
        <select name="subject" defaultValue="" required>
          <option value="" disabled>Select a service or enquiry</option>
          <option>Software engineering</option>
          <option>Artificial intelligence</option>
          <option>Cybersecurity</option>
          <option>Cloud and infrastructure</option>
          <option>IT consulting</option>
          <option>Web or mobile application</option>
          <option>Digital product or innovation</option>
          <option>Business automation</option>
          <option>Careers or partnership</option>
          <option>Other enquiry</option>
        </select>
      </label>
      <label>Message<textarea name="message" minLength={10} maxLength={5000} rows={5} required /></label>
      <div className="honeypot" aria-hidden="true"><label>Leave this field empty<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="button button-light" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send enquiry'} <ArrowUpRight size={17} />
      </button>
      {message && <p className="contact-form-status" role="status" aria-live="polite" data-state={state}>{message}</p>}
    </form>
  );
}

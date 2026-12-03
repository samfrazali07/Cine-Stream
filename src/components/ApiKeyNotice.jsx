import { useId } from 'react';
import { ExternalLink, KeyRound } from 'lucide-react';

/**
 * Clear configuration message shown when the OMDb API key is missing
 * (or was rejected). The rest of the app keeps working.
 */
export default function ApiKeyNotice({ reason = 'missing' }) {
  const titleId = useId();
  const wasRejected = reason === 'invalid';

  return (
    <section className="notice" role="alert" aria-labelledby={titleId}>
      <span className="notice__icon">
        <KeyRound aria-hidden="true" />
      </span>

      <div className="notice__body">
        <h2 id={titleId} className="notice__title">
          {wasRejected ? 'OMDb rejected the API key' : 'Add your OMDb API key to load movies'}
        </h2>
        <p className="notice__text">
          Cine-Stream gets all of its movie data from the OMDb API, which needs a free API key.
          {wasRejected
            ? ' The key in your configuration is invalid or has not been activated yet.'
            : ' No key was found in the environment.'}{' '}
          Navigation and your saved favorites keep working in the meantime.
        </p>

        <ol className="notice__steps">
          <li>
            Get a free key at{' '}
            <a href="https://www.omdbapi.com/apikey.aspx" target="_blank" rel="noopener noreferrer">
              omdbapi.com
              <ExternalLink aria-hidden="true" />
            </a>{' '}
            and activate it from the email you receive.
          </li>
          <li>
            Copy <code>.env.example</code> to a new file named <code>.env</code> in the project
            root.
          </li>
          <li>
            Set <code>VITE_OMDB_API_KEY=your_key_here</code>
          </li>
          <li>
            Restart the dev server (<code>npm run dev</code>). On Vercel, add the variable under
            Project Settings → Environment Variables and redeploy.
          </li>
        </ol>
      </div>
    </section>
  );
}

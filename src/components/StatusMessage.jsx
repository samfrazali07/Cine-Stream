/**
 * Friendly empty / error / info state.
 *
 *   <StatusMessage icon={SearchX} title="No movies found" message="Try another title.">
 *     <button>Optional action</button>
 *   </StatusMessage>
 */
export default function StatusMessage({
  icon: Icon,
  title,
  message,
  tone = 'neutral', // 'neutral' | 'error'
  compact = false,
  children,
}) {
  return (
    <div
      className={`status status--${tone} ${compact ? 'status--compact' : ''}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {Icon && (
        <span className="status__icon">
          <Icon aria-hidden="true" />
        </span>
      )}
      <p className="status__title">{title}</p>
      {message && <p className="status__message">{message}</p>}
      {children && <div className="status__actions">{children}</div>}
    </div>
  );
}

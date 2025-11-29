interface ErrorBannerProps {
  message: string;
  action?: React.ReactNode;
}

export function ErrorBanner({ message, action }: ErrorBannerProps) {
  return (
    <div className="error-banner">
      <p>{message}</p>
      {action}
    </div>
  );
}

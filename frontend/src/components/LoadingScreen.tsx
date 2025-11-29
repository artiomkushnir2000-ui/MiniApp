export function LoadingScreen({ label = "Загружаем..." }: { label?: string }) {
  return (
    <div className="loading-screen">
      <div className="spinner" />
      <p>{label}</p>
    </div>
  );
}

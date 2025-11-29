interface FabProps {
  onClick: () => void;
}

export function Fab({ onClick }: FabProps) {
  return (
    <button className="fab" onClick={onClick} aria-label="Добавить заказ">
      +
    </button>
  );
}

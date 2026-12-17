interface LoaderProps {
  message?: string;
}

export function Loader({ message = 'Loading weather...' }: LoaderProps) {
  return <output>{message}</output>;
}

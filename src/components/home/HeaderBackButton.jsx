import { useLocation } from 'react-router-dom';
import BackButton from '@/components/BackButton';

/** Reuse the shared control in the top-left header, without a second mobile back button. */
export default function HeaderBackButton() {
  const { pathname } = useLocation();
  if (pathname === '/home') return null;
  return <BackButton iconOnly />;
}
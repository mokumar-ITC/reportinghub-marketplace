// components/Loader.tsx
import CircularProgress from '@mui/material/CircularProgress';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';

const Loader = () => {
  const loading = useSelector((state: RootState) => state.loading.loading);

  if (!loading) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(255,255,255,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999
      }}
    >
      <CircularProgress color="primary" />
    </div>
  );
};

export default Loader;

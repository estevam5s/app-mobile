import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '../src/hooks/useAuth';
import { LoadingScreen } from '../src/components/ui/LoadingScreen';

export default function Index() {
  const { role, loading } = useAuth();

  if (loading) {
    return <LoadingScreen message="Inicializando LTD Hub..." />;
  }

  if (!role) {
    return <Redirect href="/login" />;
  }

  if (role === 'dashboard') {
    return <Redirect href="/(dashboard)" />;
  }

  if (role === 'alunos') {
    return <Redirect href="/(alunos)" />;
  }

  if (role === 'admin') {
    return <Redirect href="/(admin)" />;
  }

  return <Redirect href="/login" />;
}

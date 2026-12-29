'use client';

import { useEffect, useState } from 'react';
import Confetti from 'react-confetti';
import styles from './page.module.css';

interface TabNewsStats {
  totalContent: number;
}

export default function Home() {
  const [stats, setStats] = useState<TabNewsStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setWindowSize({
      width: typeof window !== 'undefined' ? window.innerWidth : 0,
      height: typeof window !== 'undefined' ? window.innerHeight : 0,
    });

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('https://www.tabnews.com.br/api/v1/contents');
        const data = await response.json();
        
        const totalContent = Array.isArray(data) ? data.length : 0;
        setStats({ totalContent });
      } catch (error) {
        console.error('Erro ao buscar dados do TabNews:', error);
        setStats({ totalContent: 0 });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <main className={styles.container}>
      <Confetti width={windowSize.width} height={windowSize.height} />
      
      <div className={styles.content}>
        <h1 className={styles.title}>
          ESTAMOS NESTE EXATO MOMENTO RESCONSTRUINO O TABNEWS
        </h1>
        
        <p className={styles.description}>
          um lugar na internet para quem trabalha com tecnologia e precisa consumir conteúdos com valor concreto
        </p>

        <div className={styles.stats}>
          {loading ? (
            <p className={styles.loading}>Carregando dados...</p>
          ) : (
            <p className={styles.contentCount}>
              <strong>{stats?.totalContent || 0}</strong> conteúdos publicados no TabNews
            </p>
          )}
        </div>

        <div className={styles.link}>
          <a 
            href="https://www.tabnews.com.br" 
            target="_blank" 
            rel="noopener noreferrer"
            className={styles.officialLink}
          >
            Visite o site oficial →
          </a>
        </div>
      </div>
    </main>
  );
}

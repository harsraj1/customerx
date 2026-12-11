import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api.js';

export function useScenarios() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchScenarios = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getPredefinedScenarios();
      setScenarios(data.scenarios || []);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load scenarios');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScenarios();
  }, [fetchScenarios]);

  return { scenarios, loading, error, refetch: fetchScenarios };
}

export function useScenario(id) {
  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchScenario = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await api.getScenario(id);
      setScenario(data.scenario);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load scenario');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchScenario();
  }, [fetchScenario]);

  return { scenario, loading, error, refetch: fetchScenario };
}
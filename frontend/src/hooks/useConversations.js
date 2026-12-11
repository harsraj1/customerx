import { useState, useCallback } from 'react';
import { api } from '../services/api.js';

export function useConversations() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 0 });
  const [stats, setStats] = useState({ active: 0, completed: 0, ended: 0 });

  const fetchConversations = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const data = await api.listConversations(params);
      setConversations(data.conversations || []);
      setPagination(data.pagination || { page: 1, limit: 20, total: 0, pages: 0 });
      setStats(data.stats || { active: 0, completed: 0, ended: 0 });
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load conversations');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchReports = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const data = await api.listReports(params);
      setConversations(data.reports || []);
      setPagination(data.pagination || { page: 1, limit: 20, total: 0, pages: 0 });
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, []);

  const startConversation = useCallback(async (data) => {
    try {
      setError(null);
      const result = await api.startConversation(data);
      return result.conversation;
    } catch (err) {
      setError(err.message || 'Failed to start conversation');
      throw err;
    }
  }, []);

  const sendMessage = useCallback(async (id, message) => {
    try {
      setError(null);
      const result = await api.sendMessage(id, message);
      return result.conversation;
    } catch (err) {
      setError(err.message || 'Failed to send message');
      throw err;
    }
  }, []);

  const endConversation = useCallback(async (id) => {
    try {
      setError(null);
      const result = await api.endConversation(id);
      return result.conversation;
    } catch (err) {
      setError(err.message || 'Failed to end conversation');
      throw err;
    }
  }, []);

  const getConversation = useCallback(async (id) => {
    try {
      setError(null);
      const data = await api.getConversation(id);
      return data.conversation;
    } catch (err) {
      setError(err.message || 'Failed to load conversation');
      throw err;
    }
  }, []);

  const getReport = useCallback(async (id) => {
    try {
      setError(null);
      const data = await api.getReport(id);
      return data.report;
    } catch (err) {
      setError(err.message || 'Failed to load report');
      throw err;
    }
  }, []);

  const evaluateConversation = useCallback(async (id) => {
    try {
      setError(null);
      const data = await api.evaluateConversation(id);
      return data.evaluation;
    } catch (err) {
      setError(err.message || 'Failed to evaluate conversation');
      throw err;
    }
  }, []);

  return {
    conversations,
    loading,
    error,
    pagination,
    stats,
    fetchConversations,
    fetchReports,
    startConversation,
    sendMessage,
    endConversation,
    getConversation,
    getReport,
    evaluateConversation
  };
}
import { useCallback, useEffect, useState } from 'react';
import { Car, CheckCircle2, Clock, HandHeart, MapPin, Phone } from 'lucide-react';
import { Layout } from '../../components/layout';
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState } from '../../components/ui';
import { EMERGENCY_REASONS } from '../../constants';
import { emergencyApi, getApiErrorMessage } from '../../services/api';
import { EmergencyRequest } from '../../types';

const statusBadge: Record<string, { variant: 'amber' | 'verified' | 'neutral'; label: string }> = {
  OPEN: { variant: 'amber', label: 'Needs help' },
  IN_PROGRESS: { variant: 'amber', label: 'In progress' },
  FULFILLED: { variant: 'verified', label: 'Helped' },
  CANCELLED: { variant: 'neutral', label: 'Cancelled' },
};

export const PartnerDashboard = () => {
  const [tab, setTab] = useState<'active' | 'completed'>('active');
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const response = await emergencyApi.getAll({ limit: 50 });
      setRequests(response.data.data ?? []);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Unable to load urgent stay requests.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleMarkHelped = async (id: string) => {
    setActionError('');
    setUpdatingId(id);
    try {
      await emergencyApi.update(id, { status: 'FULFILLED' });
      await loadRequests();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not mark request as helped.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const active = requests.filter((r) => r.status === 'OPEN' || r.status === 'IN_PROGRESS');
  const completed = requests.filter((r) => r.status === 'FULFILLED' || r.status === 'CANCELLED');
  const citiesCovered = new Set(requests.map((r) => r.city)).size;
  const visible = tab === 'active' ? active : completed;

  return (
    <Layout>
      <div className="container-gs py-8 sm:py-10">
        <div className="max-w-xl">
          <h1 className="h2">Partner dashboard</h1>
          <p className="lead mt-2 text-base">
            Travellers nearby need someone who knows the city. Here is who is waiting.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Open requests', value: active.length, icon: HandHeart },
            { label: 'Guests helped', value: completed.filter((r) => r.status === 'FULFILLED').length, icon: CheckCircle2 },
            { label: 'Cities active', value: citiesCovered, icon: MapPin },
            { label: 'Total requests', value: requests.length, icon: Clock },
          ].map((stat) => (
            <Card key={stat.label} className="p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-terracotta-50 text-terracotta-600">
                <stat.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-2xl font-bold text-neutral-900">{stat.value}</p>
              <p className="text-sm text-neutral-500">{stat.label}</p>
            </Card>
          ))}
        </div>

        <div className="mt-10 border-b border-neutral-200">
          <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Partner sections">
            {(
              [
                { id: 'active', label: 'Active requests', count: active.length },
                { id: 'completed', label: 'Completed', count: completed.length },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? 'page' : undefined}
                className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                  tab === t.id
                    ? 'border-primary-600 text-primary-700'
                    : 'border-transparent text-neutral-500 hover:border-neutral-300 hover:text-neutral-800'
                }`}
              >
                {t.label}
                {t.count > 0 && (
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${tab === t.id ? 'bg-primary-100 text-primary-700' : 'bg-neutral-100 text-neutral-500'}`}>
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {actionError && (
          <div className="mt-4 rounded-xl border border-terracotta-200 bg-terracotta-50 px-4 py-3 text-sm text-terracotta-700" role="alert">
            {actionError}
          </div>
        )}

        <div className="mt-6 space-y-4">
          {isLoading ? (
            <LoadingState label="Loading urgent stay requests…" />
          ) : loadError ? (
            <ErrorState title="Could not load requests" description={loadError} onRetry={loadRequests} />
          ) : visible.length ? (
            visible.map((req) => {
              const badge = statusBadge[req.status] ?? { variant: 'neutral' as const, label: req.status };
              const reasonLabel = EMERGENCY_REASONS.find((r) => r.value === req.purpose)?.label ?? req.purpose;
              const phone = req.phoneNumber || req.guest?.phone || '';
              const guests = req.guests ?? 1;
              const nights = req.requiredNights ?? 1;

              return (
                <Card key={req.id} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-semibold text-neutral-900">
                          {req.guest?.name ?? 'Urgent stay traveller'}
                        </h3>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500">
                        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {req.locality}, {req.city}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-neutral-600">
                        <span>Reason: {reasonLabel}</span>
                        <span>{guests} guest{guests > 1 ? 's' : ''}</span>
                        <span>{nights} night{nights > 1 ? 's' : ''}</span>
                        {phone && <span>Phone: {phone}</span>}
                      </div>
                      {req.description && (
                        <p className="mt-2.5 text-sm text-neutral-600">{req.description}</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {phone && (
                        <a href={`tel:${phone.replace(/\s/g, '')}`} className="btn-secondary btn-sm">
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          Call guest
                        </a>
                      )}
                      {(req.status === 'OPEN' || req.status === 'IN_PROGRESS') && (
                        <Button
                          size="sm"
                          loading={updatingId === req.id}
                          onClick={() => handleMarkHelped(req.id)}
                        >
                          Mark helped
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })
          ) : (
            <EmptyState
              icon={<Car className="h-7 w-7" aria-hidden="true" />}
              title={tab === 'active' ? 'No open requests right now' : 'Nothing completed yet'}
              description={
                tab === 'active'
                  ? 'When a traveller nearby asks for help, the request will show up here.'
                  : 'Requests you help complete will be listed here.'
              }
            />
          )}
        </div>
      </div>
    </Layout>
  );
};

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  CalendarDays,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { Layout } from '../../components/layout';
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState } from '../../components/ui';
import { STAY_PURPOSES } from '../../constants';
import { useAuth } from '../../lib/auth-context';
import { bookingApi, getApiErrorMessage } from '../../services/api';
import { Booking } from '../../types';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=70';

const statusBadge: Record<string, { variant: 'verified' | 'amber' | 'terracotta' | 'neutral'; label: string }> = {
  PENDING: { variant: 'amber', label: 'Awaiting host' },
  CONFIRMED: { variant: 'verified', label: 'Confirmed' },
  COMPLETED: { variant: 'neutral', label: 'Completed' },
  CANCELLED: { variant: 'terracotta', label: 'Cancelled' },
};

export const GuestDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<'upcoming' | 'past' | 'profile'>('upcoming');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const response = await bookingApi.getAll({ limit: 50 });
      setBookings(response.data.data ?? []);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Unable to load your bookings.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId: string) => {
    setActionError('');
    setCancellingId(bookingId);
    try {
      await bookingApi.cancel(bookingId);
      await loadBookings();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not cancel booking.'));
    } finally {
      setCancellingId(null);
    }
  };

  const upcoming = bookings.filter((b) => ['PENDING', 'CONFIRMED', 'CHECKED_IN'].includes(b.status));
  const past = bookings.filter((b) => ['COMPLETED', 'CANCELLED'].includes(b.status));
  const completedCount = past.filter((b) => b.status === 'COMPLETED').length;

  const initials = (user?.name ?? 'Guest')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'G';

  const tabs = [
    { id: 'upcoming', label: 'Upcoming', count: upcoming.length },
    { id: 'past', label: 'Past stays', count: past.length },
    { id: 'profile', label: 'Profile', count: 0 },
  ] as const;

  return (
    <Layout>
      <div className="container-gs py-8 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="h2">My trips</h1>
            <p className="lead mt-2 text-base">Manage your stay requests, confirmed bookings and profile.</p>
          </div>
          <Link to="/explore" className="btn-primary">
            Find your next stay
          </Link>
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
          {[
            { label: 'Upcoming trips', value: upcoming.length, icon: CalendarDays },
            { label: 'Completed stays', value: completedCount, icon: BedDouble },
            { label: 'Total bookings', value: bookings.length, icon: CheckCircle2 },
          ].map((stat) => (
            <Card key={stat.label} className="p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <stat.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-2xl font-bold text-neutral-900">{stat.value}</p>
              <p className="text-sm text-neutral-500">{stat.label}</p>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <div className="mt-10 border-b border-neutral-200">
          <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Dashboard sections">
            {tabs.map((t) => (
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

        {/* Panels */}
        <div className="mt-6">
          {tab === 'profile' ? (
            <Card className="max-w-xl p-6 sm:p-8">
              <div className="flex items-center gap-4">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-800 text-xl font-bold text-white">
                  {initials}
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-neutral-900">{user?.name ?? 'Guest'}</h2>
                  <p className="text-sm text-neutral-500">GharStay member</p>
                </div>
              </div>
              <dl className="mt-6 space-y-4 text-sm">
                {[
                  ['Email', user?.email ?? '—'],
                  ['Phone', user?.phone ?? '—'],
                  ['Role', user?.role ?? 'GUEST'],
                ].map(([label, value]) => (
                  <div key={label} className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                    <dt className="text-neutral-500">{label}</dt>
                    <dd className="font-medium text-neutral-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          ) : isLoading ? (
            <LoadingState label="Loading your bookings…" />
          ) : loadError ? (
            <ErrorState title="Could not load bookings" description={loadError} onRetry={loadBookings} />
          ) : (
            <>
              {tab === 'upcoming' && (
                upcoming.length ? (
                  <div className="space-y-4">
                    {upcoming.map((booking) => {
                      const badge = statusBadge[booking.status] ?? { variant: 'neutral' as const, label: booking.status };
                      const purposeLabel = booking.stayPurpose
                        ? STAY_PURPOSES.find((p) => p.value === booking.stayPurpose)?.label ?? booking.stayPurpose
                        : null;
                      return (
                        <Card key={booking.id} className="overflow-hidden">
                          <div className="flex flex-col sm:flex-row">
                            <div className="aspect-[16/10] w-full sm:aspect-auto sm:w-48 sm:shrink-0">
                              <img
                                src={booking.property.images[0]?.url || FALLBACK_IMAGE}
                                alt={booking.property.title}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <h3 className="font-semibold text-neutral-900">{booking.property.title}</h3>
                                  <p className="mt-0.5 flex items-center gap-1.5 text-sm text-neutral-500">
                                    <MapPin className="h-4 w-4" aria-hidden="true" />
                                    {booking.property.locality}, {booking.property.city}
                                  </p>
                                </div>
                                <Badge variant={badge.variant}>{badge.label}</Badge>
                              </div>
                              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-600">
                                <span className="inline-flex items-center gap-2">
                                  <CalendarDays className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                                  {new Date(booking.checkIn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                  {' – '}
                                  {new Date(booking.checkOut).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </span>
                                <span>{booking.guests} guest{booking.guests > 1 ? 's' : ''}</span>
                                {purposeLabel && <span>{purposeLabel}</span>}
                                <span className="font-semibold text-neutral-900">₹{booking.totalAmount.toLocaleString('en-IN')}</span>
                              </div>
                              <div className="mt-auto flex flex-wrap gap-2.5 pt-1">
                                <Link to={`/booking/${booking.id}`} className="btn-secondary btn-sm">
                                  View booking
                                </Link>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  loading={cancellingId === booking.id}
                                  className="text-terracotta-600 hover:bg-terracotta-50"
                                  onClick={() => handleCancel(booking.id)}
                                >
                                  Cancel booking
                                </Button>
                              </div>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    icon={<CalendarDays className="h-7 w-7" aria-hidden="true" />}
                    title="No upcoming trips"
                    description="When you request a stay, it will show up here with all the details."
                    action={<Link to="/explore" className="btn-primary btn-sm">Explore stays</Link>}
                  />
                )
              )}

              {tab === 'past' && (
                past.length ? (
                  <div className="space-y-4">
                    {past.map((booking) => {
                      const badge = statusBadge[booking.status] ?? { variant: 'neutral' as const, label: booking.status };
                      return (
                        <Card key={booking.id} className="overflow-hidden">
                          <div className="flex flex-col sm:flex-row">
                            <div className="aspect-[16/10] w-full sm:aspect-auto sm:w-48 sm:shrink-0">
                              <img
                                src={booking.property.images[0]?.url || FALLBACK_IMAGE}
                                alt={booking.property.title}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="flex flex-1 flex-col gap-2 p-5 sm:p-6">
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <h3 className="font-semibold text-neutral-900">{booking.property.title}</h3>
                                  <p className="mt-0.5 text-sm text-neutral-500">
                                    Stayed in {new Date(booking.checkIn).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                                  </p>
                                </div>
                                <Badge variant={badge.variant}>{badge.label}</Badge>
                              </div>
                              <div className="mt-auto flex flex-wrap gap-2.5 pt-2">
                                <Link to={`/booking/${booking.id}`} className="btn-secondary btn-sm">
                                  View booking
                                </Link>
                                <Link to={`/property/${booking.propertyId}`} className="btn-ghost btn-sm">
                                  View stay
                                </Link>
                              </div>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    icon={<BedDouble className="h-7 w-7" aria-hidden="true" />}
                    title="No past stays yet"
                    description="Your completed or cancelled trips will appear here."
                  />
                )
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};

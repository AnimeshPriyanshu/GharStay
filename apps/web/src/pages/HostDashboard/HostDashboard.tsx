import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  Clock,
  IndianRupee,
  Plus,
} from 'lucide-react';
import { Layout } from '../../components/layout';
import { AddPropertyModal } from '../../components/host/AddPropertyModal';
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState, VerificationBadge } from '../../components/ui';
import { STAY_PURPOSES } from '../../constants';
import { useAuth } from '../../lib/auth-context';
import { bookingApi, getApiErrorMessage, propertyApi } from '../../services/api';
import { Booking, HostPropertySummary } from '../../types';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=70';

const statusBadge: Record<string, { variant: 'verified' | 'amber' | 'terracotta' | 'neutral'; label: string }> = {
  PENDING: { variant: 'amber', label: 'New request' },
  CONFIRMED: { variant: 'verified', label: 'Confirmed' },
  COMPLETED: { variant: 'neutral', label: 'Completed' },
  CANCELLED: { variant: 'terracotta', label: 'Cancelled' },
};

export const HostDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState<'requests' | 'properties' | 'earnings'>('requests');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [properties, setProperties] = useState<HostPropertySummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [actionId, setActionId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const [bookingsRes, propertiesRes] = await Promise.all([
        bookingApi.getAll({ limit: 50 }),
        propertyApi.getHostProperties({ limit: 50 }),
      ]);
      setBookings(bookingsRes.data.data ?? []);
      setProperties(propertiesRes.data.data ?? []);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Unable to load host dashboard.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAccept = async (bookingId: string) => {
    setActionError('');
    setActionId(bookingId);
    try {
      await bookingApi.update(bookingId, { status: 'CONFIRMED' });
      await loadDashboard();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not accept booking request.'));
    } finally {
      setActionId(null);
    }
  };

  const handleDecline = async (bookingId: string) => {
    setActionError('');
    setActionId(bookingId);
    try {
      await bookingApi.cancel(bookingId);
      await loadDashboard();
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Could not decline booking request.'));
    } finally {
      setActionId(null);
    }
  };

  const pending = bookings.filter((b) => b.status === 'PENDING');
  const confirmed = bookings.filter((b) => b.status === 'CONFIRMED');
  const completed = bookings.filter((b) => b.status === 'COMPLETED');
  const earned = completed.reduce((sum, b) => sum + b.totalAmount, 0);
  const upcomingTotal = confirmed.reduce((sum, b) => sum + b.totalAmount, 0);
  const firstName = user?.name?.split(' ')[0] || 'Host';

  const tabs = [
    { id: 'requests', label: 'Booking requests', count: pending.length },
    { id: 'properties', label: 'My properties', count: properties.length },
    { id: 'earnings', label: 'Earnings', count: 0 },
  ] as const;

  return (
    <Layout>
      <div className="container-gs py-8 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="h2">Host dashboard</h1>
            <p className="lead mt-2 text-base">Welcome back, {firstName}. Here is how your listings are doing.</p>
          </div>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New listing
          </Button>
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Listed stays', value: properties.length, icon: Building2 },
            { label: 'New requests', value: pending.length, icon: Clock },
            { label: 'Confirmed stays', value: confirmed.length, icon: CalendarDays },
            { label: 'Completed earnings', value: `₹${earned.toLocaleString('en-IN')}`, icon: IndianRupee },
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
          <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Host dashboard sections">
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

        {actionSuccess && (
          <div className="mt-4 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-800" role="status">
            {actionSuccess}
          </div>
        )}

        <div className="mt-6">
          {isLoading ? (
            <LoadingState label="Loading your listings and booking requests…" />
          ) : loadError ? (
            <ErrorState title="Could not load host dashboard" description={loadError} onRetry={loadDashboard} />
          ) : (
            <>
              {/* Requests */}
              {tab === 'requests' && (
                bookings.length ? (
                  <div className="space-y-4">
                    {bookings.map((booking) => {
                      const badge = statusBadge[booking.status] ?? { variant: 'neutral' as const, label: booking.status };
                      const purposeLabel = booking.stayPurpose
                        ? STAY_PURPOSES.find((p) => p.value === booking.stayPurpose)?.label ?? booking.stayPurpose
                        : null;
                      const isBusy = actionId === booking.id;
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
                                <div className="min-w-0">
                                  <h3 className="font-semibold text-neutral-900">{booking.property.title}</h3>
                                  <p className="mt-0.5 text-sm text-neutral-500">
                                    {booking.guest.name} · party of {booking.guests}
                                    {purposeLabel ? ` · ${purposeLabel}` : ''}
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
                                <span className="font-semibold text-neutral-900">₹{booking.totalAmount.toLocaleString('en-IN')}</span>
                              </div>
                              <div className="mt-auto flex flex-wrap gap-2.5 pt-1">
                                {booking.status === 'PENDING' ? (
                                  <>
                                    <Button size="sm" loading={isBusy} onClick={() => handleAccept(booking.id)}>
                                      Accept request
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      disabled={isBusy}
                                      className="text-terracotta-600 hover:bg-terracotta-50"
                                      onClick={() => handleDecline(booking.id)}
                                    >
                                      Decline
                                    </Button>
                                  </>
                                ) : (
                                  <Link to={`/booking/${booking.id}`} className="btn-secondary btn-sm">
                                    View details
                                  </Link>
                                )}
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
                    title="No booking requests yet"
                    description="New guest requests for your verified stays will appear here."
                  />
                )
              )}

              {/* Properties */}
              {tab === 'properties' && (
                properties.length ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {properties.map((property) => (
                      <Card key={property.id} className="overflow-hidden">
                        <div className="relative">
                          <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                            <img
                              src={property.images[0]?.url || FALLBACK_IMAGE}
                              alt={property.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <span className="absolute left-3 top-3">
                            {property.verificationStatus === 'VERIFIED' ? (
                              <VerificationBadge className="bg-white/95 shadow-sm" />
                            ) : (
                              <Badge variant="amber">Pending review</Badge>
                            )}
                          </span>
                        </div>
                        <div className="space-y-1.5 p-4">
                          <h3 className="line-clamp-1 font-semibold text-neutral-900">{property.title}</h3>
                          <p className="text-sm text-neutral-500">{property.locality}, {property.city}</p>
                          <div className="flex items-center justify-between pt-1.5">
                            <span className="font-bold text-neutral-900">
                              ₹{property.pricePerNight.toLocaleString('en-IN')}
                              <span className="ml-1 text-xs font-medium text-neutral-400">/ night</span>
                            </span>
                            <span className="text-xs text-neutral-500">
                              {property._count?.bookings ?? 0} bookings · {property._count?.reviews ?? 0} reviews
                            </span>
                          </div>
                          <div className="flex gap-2 pt-2">
                            <Link to={`/property/${property.id}`} className="btn-secondary btn-sm flex-1">
                              View listing
                            </Link>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={<Building2 className="h-7 w-7" aria-hidden="true" />}
                    title="No listings yet"
                    description="Add your room or homestay to begin GharStay verification."
                    action={<Button size="sm" onClick={() => setShowAddModal(true)}>Add property</Button>}
                  />
                )
              )}

              {/* Earnings */}
              {tab === 'earnings' && (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-3">
                    {[
                      { label: 'Completed stay earnings', value: earned, tone: 'bg-primary-50 text-primary-800' },
                      { label: 'Confirmed upcoming stays', value: upcomingTotal, tone: 'bg-amber-50 text-amber-800' },
                      { label: 'Completed stays', value: completed.length, tone: 'bg-neutral-100 text-neutral-700', isCount: true },
                    ].map((stat) => (
                      <Card key={stat.label} className={`p-6 ${stat.tone}`}>
                        <p className="text-sm">{stat.label}</p>
                        <p className="mt-1 text-2xl font-bold">
                          {stat.isCount ? stat.value : `₹${stat.value.toLocaleString('en-IN')}`}
                        </p>
                      </Card>
                    ))}
                  </div>
                  <Card className="p-6 text-sm text-neutral-600">
                    <h3 className="font-semibold text-neutral-900">Pilot payout schedule</h3>
                    <p className="mt-2">
                      During the Rohtak pilot, payouts are settled manually after guest check-in and zero commission is charged.
                    </p>
                  </Card>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <AddPropertyModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreated={async () => {
          setShowAddModal(false);
          setTab('properties');
          setActionSuccess('Listing submitted! It now appears under My properties as Pending review until verified.');
          await loadDashboard();
        }}
      />
    </Layout>
  );
};

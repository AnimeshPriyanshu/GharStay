import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Clock, MapPin, Phone, Users } from 'lucide-react';
import { Layout } from '../../components/layout';
import { Badge, Card, ErrorState, LoadingState } from '../../components/ui';
import { STAY_PURPOSES } from '../../constants';
import { bookingApi, getApiErrorMessage } from '../../services/api';
import { Booking } from '../../types';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=70';

const statusMeta: Record<string, { variant: 'verified' | 'amber' | 'terracotta' | 'neutral'; heading: string; subtitle: string; label: string }> = {
  PENDING: {
    variant: 'amber',
    heading: 'Booking request sent!',
    subtitle: 'Your request is waiting for the host to accept. You will not be charged until your stay is confirmed.',
    label: 'Awaiting host confirmation',
  },
  CONFIRMED: {
    variant: 'verified',
    heading: 'Booking confirmed!',
    subtitle: 'The host has accepted your stay request. Your room and check-in details are confirmed below.',
    label: 'Confirmed',
  },
  COMPLETED: {
    variant: 'neutral',
    heading: 'Stay completed',
    subtitle: 'Thank you for staying with GharStay.',
    label: 'Completed',
  },
  CANCELLED: {
    variant: 'terracotta',
    heading: 'Booking cancelled',
    subtitle: 'This booking request has been cancelled.',
    label: 'Cancelled',
  },
};

export const BookingConfirmationPage = () => {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBooking = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError('');
    try {
      const response = await bookingApi.getById(id);
      setBooking(response.data.data ?? null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load booking details.'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBooking();
  }, [fetchBooking]);

  if (isLoading) {
    return (
      <Layout>
        <div className="container-gs py-16">
          <LoadingState label="Loading booking confirmation…" />
        </div>
      </Layout>
    );
  }

  if (error || !booking) {
    return (
      <Layout>
        <div className="container-gs py-16">
          <ErrorState
            title="Could not load booking"
            description={error || 'Booking not found.'}
            onRetry={fetchBooking}
          />
        </div>
      </Layout>
    );
  }

  const meta = statusMeta[booking.status] ?? {
    variant: 'neutral' as const,
    heading: 'Booking summary',
    subtitle: 'Review your stay request details below.',
    label: booking.status,
  };
  const nights = Math.max(
    1,
    Math.round((new Date(booking.checkOut).getTime() - new Date(booking.checkIn).getTime()) / 86_400_000)
  );
  const purposeLabel = booking.stayPurpose
    ? STAY_PURPOSES.find((p) => p.value === booking.stayPurpose)?.label ?? booking.stayPurpose
    : null;
  const perNight = booking.property.pricePerNight ?? Math.round(booking.totalAmount / nights);

  return (
    <Layout>
      <div className="container-gs max-w-3xl py-10 sm:py-14">
        <Card className="overflow-hidden p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-100 pb-6">
            <div className="flex items-start gap-4">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  booking.status === 'CONFIRMED' ? 'bg-primary-100 text-primary-700' : 'bg-amber-100 text-amber-700'
                }`}
              >
                {booking.status === 'CONFIRMED' ? (
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <Clock className="h-6 w-6" aria-hidden="true" />
                )}
              </span>
              <div>
                <h1 className="h2 text-2xl sm:text-3xl">{meta.heading}</h1>
                <p className="mt-1.5 text-sm text-neutral-600">{meta.subtitle}</p>
                <p className="mt-2 text-xs text-neutral-400">Reference ID: {booking.id}</p>
              </div>
            </div>
            <Badge variant={meta.variant}>{meta.label}</Badge>
          </div>

          {/* Property summary */}
          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-neutral-200 p-4 sm:flex-row sm:items-center">
            <img
              src={booking.property.images[0]?.url || FALLBACK_IMAGE}
              alt={booking.property.title}
              className="h-28 w-full rounded-xl object-cover sm:w-40"
            />
            <div className="min-w-0 flex-1">
              <Link to={`/property/${booking.propertyId}`} className="text-lg font-semibold text-neutral-900 hover:text-primary-700">
                {booking.property.title}
              </Link>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                {booking.property.locality}, {booking.property.city}
              </p>
              <p className="mt-2 text-sm text-neutral-700">
                Host: <span className="font-medium">{booking.property.host.name}</span>
                {booking.property.host.phone && (
                  <span className="ml-3 inline-flex items-center gap-1 text-neutral-500">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    {booking.property.host.phone}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Stay & price details */}
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="space-y-3 rounded-2xl bg-neutral-50 p-5 text-sm">
              <h2 className="font-semibold text-neutral-900">Stay details</h2>
              <div className="flex items-center justify-between text-neutral-600">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                  Dates
                </span>
                <span className="font-medium text-neutral-900">
                  {new Date(booking.checkIn).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  {' – '}
                  {new Date(booking.checkOut).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <div className="flex items-center justify-between text-neutral-600">
                <span className="inline-flex items-center gap-2">
                  <Users className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                  Guests
                </span>
                <span className="font-medium text-neutral-900">
                  {booking.guests} guest{booking.guests > 1 ? 's' : ''} · {nights} night{nights > 1 ? 's' : ''}
                </span>
              </div>
              {purposeLabel && (
                <div className="flex items-center justify-between text-neutral-600">
                  <span>Purpose of visit</span>
                  <span className="font-medium text-neutral-900">{purposeLabel}</span>
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-2xl bg-neutral-50 p-5 text-sm">
              <h2 className="font-semibold text-neutral-900">Price summary</h2>
              <div className="flex justify-between text-neutral-600">
                <span>
                  ₹{perNight.toLocaleString('en-IN')} × {nights} night{nights > 1 ? 's' : ''}
                </span>
                <span className="font-medium text-neutral-900">₹{booking.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Service fee (Pilot launch)</span>
                <span className="font-medium text-primary-700">₹0</span>
              </div>
              <div className="flex justify-between border-t border-neutral-200 pt-2 font-semibold text-neutral-900">
                <span>Total payable at stay</span>
                <span>₹{booking.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/guest/dashboard" className="btn-primary">
              View my trips
            </Link>
            <Link to="/explore" className="btn-secondary">
              Browse more stays
            </Link>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

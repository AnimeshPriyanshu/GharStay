export interface TrustBreakdownItem {
  label: string;
  detail: string;
  passed: boolean;
}

export interface TrustScoreSummary {
  score: number;
  items: TrustBreakdownItem[];
}

export function getTrustSummary(params: {
  verificationStatus: string;
  trustScore?: number | null;
  averageRating: number;
  reviewCount: number;
  amenityCount: number;
}): TrustScoreSummary {
  const isVerified = params.verificationStatus === 'VERIFIED';
  const verificationPts = isVerified ? 45 : 15;
  const essentialsPts = Math.min(25, 10 + params.amenityCount * 2);
  const reviewPts = params.reviewCount > 0 ? Math.round((params.averageRating / 5) * 30) : 15;
  const computed = Math.min(100, verificationPts + essentialsPts + reviewPts);
  const score = typeof params.trustScore === 'number' ? params.trustScore : computed;

  return {
    score,
    items: [
      {
        label: 'Owner & property check',
        detail: isVerified ? 'Photos & address verified by GharStay' : 'Verification review in progress',
        passed: isVerified,
      },
      {
        label: 'Safety & comfort essentials',
        detail: `${params.amenityCount} amenities listed and checked`,
        passed: params.amenityCount >= 4,
      },
      {
        label: 'Guest feedback signal',
        detail:
          params.reviewCount > 0
            ? `${params.averageRating.toFixed(1)}★ across ${params.reviewCount} review${params.reviewCount > 1 ? 's' : ''}`
            : 'New Rohtak pilot listing',
        passed: params.reviewCount > 0 ? params.averageRating >= 4 : true,
      },
    ],
  };
}

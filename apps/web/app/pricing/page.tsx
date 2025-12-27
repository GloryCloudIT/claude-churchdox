'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { Container, Card, Button } from '@churchdox/ui';
import { useAuth } from '@/lib/hooks/useAuth';

export default function PricingPage() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (!user) {
      router.push('/auth');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceId: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID,
        }),
      });

      const { url } = await response.json();

      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error('Checkout error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1">
        <Container className="py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Start with free credits, upgrade for unlimited investigations
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Tier */}
            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-2">Free</h2>
              <p className="text-3xl font-bold mb-6">
                $0<span className="text-lg font-normal text-gray-500">/month</span>
              </p>

              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span>Full scripture reading & search</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span>10 investigation credits to start</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span>All 4 investigation formats</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span>Browse magazine</span>
                </li>
              </ul>

              <Button
                variant="outline"
                fullWidth
                disabled={!!user}
                onClick={() => router.push('/auth')}
              >
                {user ? 'Current Plan' : 'Get Started'}
              </Button>
            </Card>

            {/* Pro Tier */}
            <Card className="p-8 border-2 border-blue-600">
              <div className="inline-block px-3 py-1 bg-blue-600 text-white text-sm rounded-full mb-4">
                Recommended
              </div>
              <h2 className="text-2xl font-bold mb-2">Pro</h2>
              <p className="text-3xl font-bold mb-6">
                $9.99<span className="text-lg font-normal text-gray-500">/month</span>
              </p>

              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span className="font-medium">Everything in Free, plus:</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span>100 investigation credits/month</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span>Publish to magazine</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span>Priority support</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span>Verified badge</span>
                </li>
              </ul>

              <Button
                fullWidth
                isLoading={loading}
                disabled={profile?.tier === 'pro'}
                onClick={handleCheckout}
              >
                {profile?.tier === 'pro' ? 'Current Plan' : 'Upgrade to Pro'}
              </Button>
            </Card>
          </div>
        </Container>
      </main>
    </div>
  );
}

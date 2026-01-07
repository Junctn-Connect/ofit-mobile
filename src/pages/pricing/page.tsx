import { PricingSection } from "@/components/pricing/pricing-section"
import { type PricingTier } from "@/components/pricing/pricing-card"

const pricingTiers: PricingTier[] = [
  {
    name: "Individuals",
    price: {
      monthly: 0,
      yearly: 0,
    },
    description: "Perfect for getting started with your fitness journey",
    features: [
      "Basic workout plans",
      "Nutrition tracking",
      "Progress analytics",
      "Community access",
      "Mobile app access",
    ],
    cta: "Get started",
  },
  {
    name: "Premium",
    price: {
      monthly: 19,
      yearly: 190,
    },
    description: "For serious fitness enthusiasts",
    features: [
      "Everything in Individuals",
      "AI-powered workout generation",
      "Personalized meal plans",
      "Advanced analytics",
      "Priority support",
      "Exclusive content",
    ],
    cta: "Start Premium",
    popular: true,
  },
  {
    name: "Pro",
    price: {
      monthly: 39,
      yearly: 390,
    },
    description: "For athletes and professionals",
    features: [
      "Everything in Premium",
      "1-on-1 coaching sessions",
      "Custom program design",
      "Advanced recovery tracking",
      "Performance optimization",
      "Dedicated support",
    ],
    cta: "Go Pro",
  },
  {
    name: "Enterprise",
    price: {
      monthly: "Custom",
      yearly: "Custom",
    },
    description: "For teams and organizations",
    features: [
      "Everything in Pro",
      "Team management",
      "Bulk pricing",
      "Custom integrations",
      "Dedicated account manager",
      "SLA guarantee",
    ],
    cta: "Contact Sales",
    highlighted: true,
  },
]

export default function Pricing() {
  return (
    <PricingSection
      title="Choose Your OFit Plan"
      subtitle="Unlock your full potential with personalized fitness and nutrition guidance"
      tiers={pricingTiers}
      frequencies={["monthly", "yearly"]}
    />
  )
}

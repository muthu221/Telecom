import { useState } from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Textarea } from "./ui/Textarea";
import { Img } from "./ui/Img";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  ArrowRight,
  Play,
  Zap,
  Shield,
  BarChart3,
  Users,
  Clock,
  FileText,
  Globe,
  CreditCard,
  Check,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
} from "lucide-react";
import "../style/landingpage.css"; // ✅ keep this import
import "../style/global.css"; // ✅ keep this import

const features = [
  {
    icon: Zap,
    title: "Automated Billing",
    description:
      "Automate invoice generation, payment processing, and revenue recognition with intelligent workflows.",
  },
  {
    icon: Shield,
    title: "Fraud Detection",
    description:
      "Advanced AI-powered fraud detection protects your revenue and maintains customer trust.",
  },
  {
    icon: BarChart3,
    title: "Real-time Analytics",
    description:
      "Gain actionable insights with comprehensive dashboards and customizable reports.",
  },
  {
    icon: Users,
    title: "Customer Management",
    description:
      "Centralized customer data with 360-degree view of accounts, usage, and payment history.",
  },
  {
    icon: Clock,
    title: "Usage Tracking",
    description:
      "Accurate real-time tracking of voice, data, and SMS usage across all services.",
  },
  {
    icon: FileText,
    title: "Multi-Currency Support",
    description:
      "Bill customers worldwide with support for 150+ currencies and automatic conversion.",
  },
  {
    icon: Globe,
    title: "Cloud-Based",
    description:
      "Access your billing system anywhere with our secure, scalable cloud infrastructure.",
  },
  {
    icon: CreditCard,
    title: "Payment Gateway",
    description:
      "Integrated payment processing with support for all major payment methods and providers.",
  },
];

const benefits = [
  "Reduce billing errors by up to 95%",
  "Cut operational costs by 40%",
  "Improve cash flow with faster payments",
  "Enhance customer satisfaction scores",
  "Scale seamlessly as you grow",
  "Ensure regulatory compliance",
];

export default function LandingPage() {
 const navigate = useNavigate();

  return (
    <div className="landing-page min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 z-negative">
        <div
          className="absolute bg-blob bg-blob-blue animate-blob"
          style={{ top: "0", left: "25%" }}
        />
        <div
          className="absolute bg-blob bg-blob-purple animate-blob animation-delay-2s"
          style={{ top: "0", right: "25%" }}
        />
        <div
          className="absolute bg-blob bg-blob-pink animate-blob animation-delay-4s"
          style={{ bottom: "0", left: "33%" }}
        />
      </div>

      {/* Header */}
      <header className="landing-header-fixed">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <div className="landing-logo-box">
              <span>SW</span>
            </div>
            <h1 className="text-lg">Sky Wave Telecom</h1>
          </div>

          <nav className="flex items-center gap-8 md-inline-flex hidden">
            <a href="#features" className="landing-nav-item">
              Features
            </a>
            <a href="#benefits" className="landing-nav-item">
              Benefits
            </a>
            <a href="#contact" className="landing-nav-item">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              className="hidden md-inline-flex"
              onClick={() =>  navigate("/login")}
            >
              Sign In
            </Button>
            <Button onClick={() =>  navigate("/signup")}>Get Started</Button>
            <Button variant="ghost" size="icon" className="md-hidden">
              <Menu className="icon-md" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        {/* Hero */}
        <section className="landing-hero-section">
          <div className="landing-hero-gradient-bg" />

          <div className="container">
            <div className="grid lg-grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <span className="badge badge-gradient shadow-lg">
                  Next-Gen Billing Solution
                </span>

                <h1 className="text-5xl">
                  Streamline Your Telecom Billing Operations
                </h1>

                <p className="text-xl text-muted">
                  Sky Wave Telecom delivers intelligent, automated billing
                  solutions that reduce costs, eliminate errors, and enhance
                  customer satisfaction.
                </p>

                <div className="flex flex-wrap gap-4">
                  <Button size="lg" onClick={() => navigate("/signup")}>
                    Start Free Trial
                    <ArrowRight className="icon-md" />
                  </Button>
                  
                </div>

                <div className="flex items-center gap-8 pt-4">
                  <div>
                    <div className="text-2xl font-semibold">99.9%</div>
                    <div className="text-sm text-muted">Uptime</div>
                  </div>
                  <div className="landing-stats-separator" />
                  <div>
                    <div className="text-2xl font-semibold">500+</div>
                    <div className="text-sm text-muted">Customers</div>
                  </div>
                  <div className="landing-stats-separator" />
                  <div>
                    <div className="text-2xl font-semibold">24/7</div>
                    <div className="text-sm text-muted">Support</div>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div
                  className="absolute inset-0 gradient-blue-purple rounded-3xl opacity-20"
                  style={{ filter: "blur(80px)" }}
                />
                <Img
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71"
                  alt="Sky Wave Telecom Dashboard"
                  className="relative rounded-3xl shadow-2xl w-full"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-20 landing-muted-section relative">
          <div className="container">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-4xl mb-4">
                Powerful Features for Modern Telecom
              </h2>
              <p className="text-xl text-muted">
                Everything you need to manage billing operations efficiently and
                scale your business
              </p>
            </div>

            <div className="grid md-grid-cols-2 lg-grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <Card key={index} hover className="p-6 opacity-80 backdrop-blur">
                  <div className="landing-feature-iconbox mb-4">
                    <feature.icon className="icon-lg" />
                  </div>
                  <h3 className="mb-2">{feature.title}</h3>
                  <p className="text-muted">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section id="benefits" className="py-20">
          <div className="container">
            <div className="grid lg-grid-cols-2 gap-12 items-center">
              <div className="relative">
                <div
                  className="absolute gradient-purple-pink rounded-3xl opacity-20"
                  style={{ inset: "-1rem", filter: "blur(60px)" }}
                />
                <Img
                  src="https://images.unsplash.com/photo-1759844197486-5b3612c7d534"
                  alt="Team collaboration"
                  className="relative rounded-3xl shadow-xl w-full"
                />
              </div>

              <div className="space-y-6">
                <h2 className="text-4xl">Transform Your Billing Operations</h2>
                <p className="text-xl text-muted">
                  Join hundreds of telecom providers who trust Sky Wave to power
                  their billing infrastructure.
                </p>

                <div className="space-y-4">
                  {benefits.map((benefit, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="landing-checkmark-circle">
                        <Check className="icon-md" />
                      </div>
                      <span className="text-lg">{benefit}</span>
                    </div>
                  ))}
                </div>

                <blockquote className="landing-testimonial-quote">
                  "Sky Wave Telecom has revolutionized our billing process. We've
                  seen a 60% reduction in billing disputes and our customers love
                  the transparency."
                  <footer className="mt-2">— Sarah Johnson, CFO at TeleConnect</footer>
                </blockquote>
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="py-20">
          <div className="container">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-4xl mb-4">Get in Touch</h2>
              <p className="text-xl text-muted">
                Have questions? Our team is here to help you get started.
              </p>
            </div>

            <div className="grid lg-grid-cols-3 gap-8 max-w-6xl mx-auto">
              <div style={{ gridColumn: "span 2" }}>
                <Card className="p-8">
                  <form className="space-y-6">
                    <div className="grid md-grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label htmlFor="name">Name</label>
                        <Input id="name" placeholder="John Doe" />
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="email">Email</label>
                        <Input id="email" type="email" placeholder="john@example.com" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="company">Company</label>
                      <Input id="company" placeholder="Your Company Name" />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="message">Message</label>
                      <Textarea id="message" placeholder="Tell us about your billing needs..." />
                    </div>

                    <Button type="submit" size="lg">
                      Send Message
                    </Button>
                  </form>
                </Card>
              </div>

              <div className="space-y-6">
                {[
                  { icon: Mail, title: "Email", info: "support@skywavetelecom.com" },
                  { icon: Phone, title: "Phone", info: "+1 (555) 123-4567" },
                  {
                    icon: MapPin,
                    title: "Office",
                    info: "123 Tech Plaza\nSan Francisco, CA 94105",
                  },
                ].map((item, i) => (
                  <Card key={i} className="p-6 opacity-80 backdrop-blur">
                    <div className="flex items-start gap-4">
                      <div className="landing-contact-iconbox gradient-blue-purple">
                        <item.icon className="icon-lg" />
                      </div>
                      <div>
                        <h4 className="mb-1">{item.title}</h4>
                        <p className="text-muted whitespace-pre-line">{item.info}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="landing-muted-section border-t py-12">
        <div className="container">
          <div className="grid md-grid-cols-2 lg-grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="landing-logo-box" style={{ width: "2rem", height: "2rem" }}>
                  <span className="text-sm">SW</span>
                </div>
                <span>Sky Wave Telecom</span>
              </div>
              <p className="text-muted mb-4">
                Next-generation billing solutions for modern telecom providers.
              </p>
              <div className="flex gap-3">
                {[Facebook, Twitter, Linkedin, Instagram].map((Icon, i) => (
                  <a key={i} href="#" className="landing-social-btn">
                    <Icon className="icon-md" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-4">Product</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#features" className="landing-footer-navlink">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="landing-footer-navlink">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="landing-footer-navlink">
                    Security
                  </a>
                </li>
                <li>
                  <a href="#" className="landing-footer-navlink">
                    Integrations
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4">Company</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="landing-footer-navlink">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#" className="landing-footer-navlink">
                    Careers
                  </a>
                </li>
                <li>
                  <a href="#" className="landing-footer-navlink">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#contact" className="landing-footer-navlink">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4">Resources</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="landing-footer-navlink">
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="#" className="landing-footer-navlink">
                    API Reference
                  </a>
                </li>
                <li>
                  <a href="#" className="landing-footer-navlink">
                    Support Center
                  </a>
                </li>
                <li>
                  <a href="#" className="landing-footer-navlink">
                    Status
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t flex flex-col md-flex-row justify-between items-center gap-4">
            <p className="text-muted">© 2025 Sky Wave Telecom. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="landing-footer-navlink">
                Privacy Policy
              </a>
              <a href="#" className="landing-footer-navlink">
                Terms of Service
              </a>
              <a href="#" className="landing-footer-navlink">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

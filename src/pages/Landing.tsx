import Header from '../components/landing/Header';
import Hero from '../components/landing/Hero';
import About from '../components/landing/About';
import Schedule from '../components/landing/Schedule';
import Tips from '../components/landing/Tips';
import Calendar from '../components/landing/Calendar';
import Store from '../components/landing/Store';
import Location from '../components/landing/Location';
import BookingForm from '../components/landing/BookingForm';
import Footer from '../components/landing/Footer';

export default function Landing() {
  return (
    <div className="min-h-screen bg-akxe-black text-white">
      <Header />
      <Hero />
      <About />
      <Schedule />
      <Tips />
      <Calendar />
      <Store />
      <Location />
      <BookingForm />
      <Footer />
    </div>
  );
}

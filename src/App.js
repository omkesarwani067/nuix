
import './App.css';
import About from './components/About';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import WhyUs from './components/Why';
import Technologies from './components/Technologies';
import Services from './components/Services';
import Career from './components/Career';
import CareerCTA from './components/CareerCTA';
import ScrollTop from './components/ScrollTop';
import NuixSectors from './components/NuixSectors';



function App() {
  return (
    <div className="App">
      <Navbar/>
      <Hero/>
      <About/>
      <WhyUs/>
      <Services/>
      <Technologies/>
      <NuixSectors/>
            <CareerCTA/>
      <Career/>

      <Footer/>
      <ScrollTop/>
    </div>
  );
}

export default App;
import logo from '../assets/logo.jpg';

const Footer = () => {
  return (
    <footer className="bg-[#0b1329] text-slate-400 py-16 mt-auto">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-slate-800">
        {/* Left Section */}
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center space-x-2.5 font-bold text-white text-xl tracking-tight">
            <img src={logo} alt="Learnify Logo" className="w-8 h-8 object-contain rounded-md" />
            <span>Learnify</span>
          </div>
          <p className="text-sm leading-relaxed max-w-sm">
            Lorem ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text.
          </p>
        </div>

        {/* Middle Section */}
        <div className="md:col-span-3 space-y-4">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider">Company</h4>
          <ul className="space-y-2.5 text-sm">
            <li><a href="/" className="hover:text-white transition">Home</a></li>
            <li><a href="#" className="hover:text-white transition">About us</a></li>
            <li><a href="#" className="hover:text-white transition">Contact us</a></li>
            <li><a href="#" className="hover:text-white transition">Privacy policy</a></li>
          </ul>
        </div>

        {/* Right Section */}
        <div className="md:col-span-4 space-y-4">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider">Subscribe to our newsletter</h4>
          <p className="text-sm leading-relaxed">
            The latest news, articles, and resources, sent to your inbox weekly.
          </p>
          <div className="flex items-center bg-[#17223b] rounded-xl overflow-hidden p-1.5 border border-slate-700">
            <input 
              type="email" 
              placeholder="Enter your email" 
              className="w-full bg-transparent border-none outline-none focus:ring-0 text-sm text-white px-3"
            />
            <button className="px-4 py-2 bg-[#0f62fe] hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition flex-shrink-0">
              Subscribe
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-8 flex flex-col md:flex-row justify-between items-center text-xs space-y-4 md:space-y-0">
        <p>&copy; {new Date().getFullYear()} Learnify. All Right Reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;

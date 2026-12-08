import Home from './Pages/Home';
import { Route, Routes } from 'react-router-dom';
import Chatbot from './Pages/Chatbot';
import Play from './Pages/Play';
import Vis from './Pages/Vis';
import ID from './Pages/ID';
import Analysis from './Pages/Analysis';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import ServerError from '@/components/ServerError';
import VerifyCodeforces from './Pages/Battle';
import Errorpage from './Pages/Errorpage';


function App() {
  return (
    <Routes>
      <Route path='/server-error' element={<ServerError />} />
      <Route path='/' element={<Home />} />
      <Route path='/play' element={<ProtectedRoute><Play /></ProtectedRoute>} />
      <Route path='/chatbot' element={<ProtectedRoute><Chatbot /></ProtectedRoute>} />
      <Route path='/visualize' element={<ProtectedRoute><Vis /></ProtectedRoute>} />
      <Route path='/userID' element={<ProtectedRoute><ID /></ProtectedRoute>} />
      <Route path='/Analysis' element={<ProtectedRoute><Analysis /></ProtectedRoute>} />
      <Route path="/Battle" element={<VerifyCodeforces />} />
      <Route path="*" element={<Errorpage />} />
    </Routes>
  );
}

export default App;

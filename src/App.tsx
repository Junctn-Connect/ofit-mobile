import { RouterProvider } from 'react-router-dom';
import { router } from './routes';
import { Providers } from './components/Providers';
import './globals.css';

function App() {
  return (
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  );
}

export default App;

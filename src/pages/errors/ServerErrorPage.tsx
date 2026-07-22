import { useNavigate } from 'react-router-dom';
import { RefreshCw, Home } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { ROUTES } from '../../constants';

export const ServerErrorPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background bg-grid flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center animate-fade-in">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-destructive mb-4">500</h1>
          <h2 className="text-2xl font-semibold text-foreground mb-2">
            Internal Server Error
          </h2>
          <p className="text-muted-foreground">
            Something went wrong on our end. Our team has been notified and is working on a fix.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={() => window.location.reload()} variant="outline" size="lg">
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
          <Button onClick={() => navigate(ROUTES.DASHBOARD)} size="lg">
            <Home className="h-4 w-4" />
            Go Home
          </Button>
        </div>
      </div>
    </div>
  );
};

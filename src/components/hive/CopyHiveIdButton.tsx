import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Link, Check } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface CopyHiveIdButtonProps {
  hiveId: string;
  variant?: 'button' | 'icon';
  className?: string;
}

export const CopyHiveIdButton = ({ hiveId, variant = 'button', className }: CopyHiveIdButtonProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hiveId);
      setCopied(true);
      toast.success('ID da Colmeia copiado! Cole este ID no portal de configuração do ESP32.');
      
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      toast.error('Erro ao copiar ID');
    }
  };

  if (variant === 'icon') {
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={handleCopy}
        className={cn('h-8 w-8', className)}
        title="Copiar ID da Colmeia"
      >
        {copied ? (
          <Check className="h-4 w-4 text-green-600" />
        ) : (
          <Link className="h-4 w-4" />
        )}
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      onClick={handleCopy}
      className={className}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4" />
          ID Copiado
        </>
      ) : (
        <>
          <Link className="h-4 w-4" />
          Conectar Hardware
        </>
      )}
    </Button>
  );
};

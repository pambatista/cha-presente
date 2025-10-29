'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Presente } from '@/types/presente';
import { Gift, Check } from 'lucide-react';
import Image from 'next/image';

interface ListaPublicaClientProps {
  userId: string;
}

export function ListaPublicaClient({ userId }: ListaPublicaClientProps) {
  const [presentes, setPresentes] = useState<Presente[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPresentes = async () => {
    try {
      const response = await fetch(`/api/presentes?userId=${userId}`);
      const data = await response.json();
      setPresentes(data);
    } catch (error) {
      toast.error('Erro ao carregar presentes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPresentes();
  }, [userId]);

  const handleSelecionar = async (id: string, selecionado: boolean) => {
    if (selecionado) {
      toast.error('Este presente já foi selecionado');
      return;
    }

    try {
      const response = await fetch(`/api/presentes/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ selecionado: true }),
      });

      if (!response.ok) {
        toast.error('Erro ao selecionar presente');
        return;
      }

      toast.success('Presente selecionado com sucesso!');
      fetchPresentes();
    } catch (error) {
      toast.error('Erro ao selecionar presente');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="bg-pink-100 p-4 rounded-full">
              <Gift className="h-12 w-12 text-rose-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Chá da Amanda
          </h1>
          <p className="text-lg text-gray-600">Sugestões de Presentes</p>
        </div>

        {presentes.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">
                Nenhum presente disponível no momento.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {presentes.map((presente) => (
              <Card
                key={presente.id}
                className={`overflow-hidden transition-all ${
                  presente.selecionado
                    ? 'border-2 border-gray-400 opacity-60'
                    : 'hover:shadow-lg'
                }`}
              >
                <div className="relative h-48 bg-gray-100">
                  <Image
                    src={presente.imagem}
                    alt={presente.nome}
                    fill
                    className="object-contain"
                    unoptimized
                  />
                </div>
                <CardHeader>
                  <CardTitle
                    className={`text-lg ${
                      presente.selecionado ? 'text-gray-500 line-through' : ''
                    }`}
                  >
                    {presente.nome}
                  </CardTitle>
                  {presente.selecionado && (
                    <p className="text-sm text-red-600 font-medium">
                      ✓ Presente já selecionado
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() =>
                      handleSelecionar(presente.id, presente.selecionado)
                    }
                    disabled={presente.selecionado}
                    className={`w-full ${
                      !presente.selecionado
                        ? 'cursor-pointer'
                        : 'cursor-not-allowed'
                    }`}
                    variant={presente.selecionado ? 'secondary' : 'default'}
                  >
                    {presente.selecionado
                      ? 'Indisponível'
                      : 'Quero Levar Este!'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

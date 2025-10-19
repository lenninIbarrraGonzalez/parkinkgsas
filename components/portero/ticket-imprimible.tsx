'use client';

import QRCode from 'react-qr-code';
import { formatDateTime } from '@/lib/utils';
import type { Vehiculo, Parqueadero } from '@/lib/types';

interface TicketImprimibleProps {
  vehiculo: Vehiculo;
  parqueadero: Parqueadero;
}

export function TicketImprimible({ vehiculo, parqueadero }: TicketImprimibleProps) {
  // Datos para el código QR
  const qrData = JSON.stringify({
    ticketId: vehiculo.ticketId,
    parqueaderoId: vehiculo.parqueaderoId,
    placa: vehiculo.placa,
    descripcion: vehiculo.descripcion,
    categoria: vehiculo.categoria,
    horaEntrada: vehiculo.horaEntrada,
  });

  return (
    <>
      <style jsx global>{`
        @media print {
          /* Ocultar todo el contenido de la página */
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          body * {
            visibility: hidden !important;
          }

          /* Mostrar solo el ticket */
          .ticket-imprimible,
          .ticket-imprimible * {
            visibility: visible !important;
          }

          /* Ocultar la navegación y otros elementos */
          nav,
          header,
          footer,
          .no-print,
          [role="navigation"] {
            display: none !important;
          }

          .ticket-imprimible {
            position: absolute !important;
            left: 50% !important;
            top: 0 !important;
            transform: translateX(-50%) !important;
            width: 80mm !important;
            max-width: 80mm !important;
            margin: 0 !important;
            padding: 10mm !important;
            background: white !important;
            box-shadow: none !important;
            border: none !important;
          }

          /* Evitar saltos de página dentro del ticket */
          .ticket-imprimible {
            page-break-inside: avoid !important;
          }

          /* Asegurar que no haya márgenes extra */
          @page {
            margin: 0mm;
            size: 80mm auto;
          }
        }

        @media screen {
          .ticket-imprimible {
            display: none;
          }
        }

        .ticket-imprimible {
          font-family: 'Courier New', monospace;
          color: #000;
          background: #fff;
        }

        .ticket-header {
          text-align: center;
          border-bottom: 2px dashed #000;
          padding-bottom: 10px;
          margin-bottom: 10px;
        }

        .ticket-title {
          font-size: 18px;
          font-weight: bold;
          margin-bottom: 5px;
        }

        .ticket-subtitle {
          font-size: 12px;
          margin: 2px 0;
        }

        .ticket-body {
          margin: 15px 0;
        }

        .ticket-row {
          display: flex;
          justify-content: space-between;
          margin: 8px 0;
          font-size: 12px;
        }

        .ticket-label {
          font-weight: bold;
        }

        .ticket-value {
          text-align: right;
        }

        .ticket-number {
          text-align: center;
          margin: 15px 0;
        }

        .ticket-number-value {
          font-size: 32px;
          font-weight: bold;
          letter-spacing: 3px;
        }

        .ticket-qr {
          text-align: center;
          margin: 20px 0;
          padding: 10px;
          border: 2px dashed #000;
        }

        .ticket-qr-label {
          font-size: 10px;
          margin-top: 8px;
          font-weight: bold;
        }

        .ticket-footer {
          text-align: center;
          border-top: 2px dashed #000;
          padding-top: 10px;
          margin-top: 15px;
          font-size: 10px;
        }

        .ticket-important {
          margin-top: 10px;
          padding: 8px;
          border: 1px solid #000;
          font-size: 10px;
          font-weight: bold;
          text-align: center;
        }
      `}</style>

      <div className="ticket-imprimible">
        <div className="ticket-header">
          <div className="ticket-title">{parqueadero.nombre}</div>
          <div className="ticket-subtitle">{parqueadero.direccion}</div>
          <div className="ticket-subtitle">Tel: {parqueadero.telefono}</div>
        </div>

        <div className="ticket-number">
          <div style={{ fontSize: '12px', marginBottom: '5px' }}>TICKET No.</div>
          <div className="ticket-number-value">{vehiculo.ticketId}</div>
        </div>

        <div className="ticket-body">
          <div className="ticket-row">
            <span className="ticket-label">Fecha/Hora Entrada:</span>
          </div>
          <div className="ticket-row">
            <span className="ticket-value" style={{ width: '100%', textAlign: 'center', fontSize: '13px' }}>
              {formatDateTime(vehiculo.horaEntrada)}
            </span>
          </div>

          <div className="ticket-row" style={{ marginTop: '15px' }}>
            <span className="ticket-label">
              {vehiculo.placa ? 'Placa:' : 'Descripción:'}
            </span>
            <span className="ticket-value">
              {vehiculo.placa || vehiculo.descripcion}
            </span>
          </div>

          <div className="ticket-row">
            <span className="ticket-label">Categoría:</span>
            <span className="ticket-value" style={{ textTransform: 'uppercase' }}>
              {vehiculo.categoria}
            </span>
          </div>

          <div className="ticket-row">
            <span className="ticket-label">Empleado:</span>
            <span className="ticket-value">{vehiculo.empleadoId}</span>
          </div>
        </div>

        <div className="ticket-qr">
          <QRCode
            value={qrData}
            size={150}
            level="H"
            style={{ margin: '0 auto' }}
          />
          <div className="ticket-qr-label">ESCANEE PARA SALIDA RÁPIDA</div>
        </div>

        <div className="ticket-important">
          ¡CONSERVE ESTE TICKET!
          <br />
          NECESARIO PARA LA SALIDA
        </div>

        <div className="ticket-footer">
          <div>Gracias por su preferencia</div>
          <div style={{ marginTop: '5px' }}>www.parkingsaas.com</div>
        </div>
      </div>
    </>
  );
}

<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class RestaurantNewOrderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public string $branchName,
        public int $itemsCount,
        public string $orderTypeLabel,
        public string $dashboardUrl,
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Tastio • Porosi e re #{$this->order->order_number} ({$this->branchName})",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.restaurant-new-order',
        );
    }
}

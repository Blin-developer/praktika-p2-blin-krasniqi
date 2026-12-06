<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ApplicationNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public string $badgeLabel,
        public string $headline,
        public string $bodyMessage,
        public array $details = [],
        public ?string $ctaUrl = null,
        public ?string $ctaLabel = null,
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Tastio • {$this->headline}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.application-notification',
        );
    }
}

<?php

declare(strict_types=1);

namespace Redirecting\Enums;

enum EventType: string {
	case Redirect  = 'redirect';
	case NotFound  = '404';
}

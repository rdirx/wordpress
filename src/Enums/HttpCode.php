<?php

declare(strict_types=1);

namespace Redirecting\Enums;

enum HttpCode: int {
	case MovedPermanently  = 301;
	case Found             = 302;
	case TemporaryRedirect = 307;
	case PermanentRedirect = 308;
	case NotFound          = 404;
	case Gone              = 410;
}

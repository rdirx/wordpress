<?php

declare(strict_types=1);

namespace Redirecting\Enums;

enum ActionType: string {
	case Redirect = 'redirect';
	case Error    = 'error';
}

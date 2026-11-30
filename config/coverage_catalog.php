<?php

return [
    'iaaas' => array_merge(
        require __DIR__.'/coverage/iaaas/account.php',
        require __DIR__.'/coverage/iaaas/cash_in.php',
        require __DIR__.'/coverage/iaaas/cash_out.php',
        require __DIR__.'/coverage/iaaas/transactions.php',
        require __DIR__.'/coverage/iaaas/webhook.php',
        require __DIR__.'/coverage/iaaas/batches_billings.php',
        require __DIR__.'/coverage/iaaas/history_codes.php',
    ),
    'ibaas' => array_merge(
        require __DIR__.'/coverage/ibaas/auth.php',
        require __DIR__.'/coverage/ibaas/onboarding.php',
        require __DIR__.'/coverage/ibaas/account.php',
        require __DIR__.'/coverage/ibaas/pix.php',
        require __DIR__.'/coverage/ibaas/cash_in.php',
        require __DIR__.'/coverage/ibaas/cash_out.php',
        require __DIR__.'/coverage/ibaas/transactions.php',
        require __DIR__.'/coverage/ibaas/limits.php',
        require __DIR__.'/coverage/ibaas/webhooks.php',
        require __DIR__.'/coverage/ibaas/payers.php',
        require __DIR__.'/coverage/ibaas/batches_billings.php',
        require __DIR__.'/coverage/ibaas/med.php',
        require __DIR__.'/coverage/ibaas/services.php',
        require __DIR__.'/coverage/ibaas/history_codes.php',
    ),
];

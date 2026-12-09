# 00 Portfolio Error Handler

n8n runs this workflow when another portfolio workflow throws in production. It formats the execution error and POSTs it to `MOCK_BASE_URL/alerts`. If that POST fails, the error output still returns `alert: error_workflow` and the original message.

Do not assign this workflow as its own error workflow.

Khin Mg San wrote this handler for the portfolio. It is not based on a copied template.

# Data-source integration notes

Potential official sources to evaluate:
- AGMARKNET: https://agmarknet.gov.in/
- e-NAM: https://www.enam.gov.in/
- Open Government Data: https://www.data.gov.in/
- APEDA: https://apeda.gov.in/
- DGFT: https://www.dgft.gov.in/

Before integration, verify API availability, authentication, terms of use, refresh cadence, mango-specific coverage and unit definitions.

Keep these price categories separate:
1. Government mandi observations.
2. Farmer marketplace asking prices.
3. Buyer offers.
4. Completed transaction prices.

Each imported observation must retain source, market, commodity/variety mapping, unit, observed timestamp and ingestion timestamp. Never represent demo or stale data as live.

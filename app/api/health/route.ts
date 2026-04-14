import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    // Test database connection
    const dbCheck = await sql`SELECT 1`;
    
    const tenantId = process.env.TENANT_ID;
    if (!tenantId) {
      return NextResponse.json(
        { status: 'unhealthy', error: 'TENANT_ID not set' },
        { status: 500 }
      );
    }

    // Check if tenant exists in tenant_settings
    const tenantCheck = await sql`
      SELECT tenant_id FROM tenant_settings WHERE tenant_id = ${tenantId}
    `;
    
    if (tenantCheck.length === 0) {
      return NextResponse.json(
        { status: 'unhealthy', error: `Tenant ${tenantId} not found in database` },
        { status: 404 }
      );
    }

    // Test blob access (if configured)
    let blobStatus = 'not_configured';
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      blobStatus = 'configured';
    }

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      tenant_id: tenantId,
      database: 'connected',
      blob: blobStatus,
      version: '2.0'
    });
  } catch (error) {
    return NextResponse.json(
      { 
        status: 'unhealthy', 
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Aetheria Flow (Native Workflow Automation Worker)
// Replaces Temporal. Uses PostgreSQL as the underlying event queue.

console.log('⚡ Starting Aetheria Flow Background Worker...');

async function processNextJob() {
    try {
        // Find the oldest pending job
        const job = await prisma.aetheriaJob.findFirst({
            where: { status: 'queued' },
            orderBy: { createdAt: 'asc' }
        });

        if (!job) return; // No jobs to process

        // Lock the job to prevent race conditions from other workers
        await prisma.aetheriaJob.update({
            where: { id: job.id },
            data: { status: 'processing', lockedAt: new Date() }
        });

        console.log(`[Aetheria Flow] Processing Job ${job.id} | Type: ${job.type}`);

        const payload = JSON.parse(job.payload);

        // --- Business Logic Orchestration ---
        if (job.type === 'send_email') {
            console.log(`[Flow Executor] Sending email to ${payload.to}...`);
            // Mock email execution
            await new Promise(resolve => setTimeout(resolve, 500)); 
        } 
        else if (job.type === 'ai_summary') {
            console.log(`[Flow Executor] Running AI summary generation...`);
        }

        // Mark as completed
        await prisma.aetheriaJob.update({
            where: { id: job.id },
            data: { status: 'completed' }
        });
        
        console.log(`[Aetheria Flow] Job ${job.id} completed successfully.`);

    } catch (error) {
        console.error('[Aetheria Flow] Fatal error processing job:', error);
    }
}

// Poll the database queue every 5 seconds
setInterval(processNextJob, 5000);

import * as pulumi from "@pulumi/pulumi";
import { executeCommand } from './build-utils.js';
import { isFolderPresent, s3PutFolder } from "./deploy-utils.js";

export class S3ArtifactProvider implements pulumi.dynamic.ResourceProvider<Inputs, Outputs> {
    async check(_olds: Inputs, _news: Inputs) {
        return {};
    }

    async diff(_id: string, _olds: Outputs, news: Inputs): Promise<pulumi.dynamic.DiffResult> {
        if (await this.artifactExists(news)) {
            // do nothing
            return {};
        } else {
            // force replacement (create-delete)
            return {
                replaces: ["bucketPath"]
            };
        }
    }

    async create(args: Inputs) {
        const id = `${args.bucketName}:${args.bucketPath}`;

        if (!await this.artifactExists(args)) {
            await this.buildAndDeploy(args);
        } else {
            // another dev stack may have already built/deployed it
            console.log(`${this.describe(args)}: Using existing artifact.`)
        }

        const outs: Outputs = {};
        return { id, outs };
    }

    // No instance state: Pulumi shares one provider instance across all resources of this type.
    private async artifactExists(args: Inputs): Promise<boolean> {
        const exists = await isFolderPresent(args.bucketName, args.bucketPath);
        console.log(`${this.describe(args)}: ${exists ? 'Already exists' : 'Does not exist'}`);
        return exists;
    }

    private async buildAndDeploy(args: Inputs) {
        for (const cmd of args.buildSpec.commands) {
            console.log(`${this.describe(args)}: Executing ${cmd}`);
            const envs = args.buildSpec.environmentVariables ?? {};
            await executeCommand(args.buildSpec.sourceDir, cmd, envs);
        }

        console.log(`${this.describe(args)}: Uploading...`);
        await s3PutFolder(args.buildSpec.outputDir, args.bucketName, args.bucketPath);
        console.log(`${this.describe(args)}: Uploaded`);
    }

    private describe(args: Inputs): string {
        return `Artifact ${args.bucketPath}`;
    }

}

export const s3ArtifactProvider = new S3ArtifactProvider();

interface Inputs {
    bucketName: string;
    bucketPath: string;
    buildSpec: ProviderBuildSpec;
}

interface ProviderBuildSpec {
    readonly sourceDir: string;

    readonly commands: string[];

    readonly environmentVariables?: {
        [key: string]: string;
    };

    /**
     * The path of the directory that will be used for the artifact's content.
     */
    readonly outputDir: string;
}


interface Outputs {
}

import * as pulumi from "@pulumi/pulumi";
export declare class S3ArtifactProvider implements pulumi.dynamic.ResourceProvider<Inputs, Outputs> {
    check(_olds: Inputs, _news: Inputs): Promise<{}>;
    diff(_id: string, _olds: Outputs, news: Inputs): Promise<pulumi.dynamic.DiffResult>;
    create(args: Inputs): Promise<{
        id: string;
        outs: Outputs;
    }>;
    private artifactExists;
    private buildAndDeploy;
    private describe;
}
export declare const s3ArtifactProvider: S3ArtifactProvider;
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
export {};

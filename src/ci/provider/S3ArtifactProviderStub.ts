import * as pulumi from "@pulumi/pulumi";
import type { S3ArtifactProvider } from "./S3ArtifactProvider";

/**
 * The provider that Pulumi serializes into the stack state.
 *
 * Pulumi stores a dynamic provider's code in the state and runs the stored code for deletes and refreshes.
 * Modules referenced by that code are stored as paths below node_modules, which with pnpm contain a per-install
 * directory name. Such a path breaks as soon as the toolbox is reinstalled, e.g. after an upgrade.
 *
 * This stub therefore only references the implementation by its package path, so the installed version of the
 * toolbox always runs, and its serialized form stays the same across toolbox versions.
 * The required path is part of the state of existing stacks: never move or rename that file.
 */
export class S3ArtifactProviderStub implements pulumi.dynamic.ResourceProvider {
    check(olds: any, news: any): Promise<pulumi.dynamic.CheckResult> {
        return implementation().check(olds, news);
    }

    diff(id: string, olds: any, news: any): Promise<pulumi.dynamic.DiffResult> {
        return implementation().diff(id, olds, news);
    }

    create(inputs: any): Promise<pulumi.dynamic.CreateResult> {
        return implementation().create(inputs);
    }
}

function implementation(): S3ArtifactProvider {
    return require("@datalisk/pulumi-aws-toolbox/dist/ci/provider/S3ArtifactProvider.js").s3ArtifactProvider;
}
